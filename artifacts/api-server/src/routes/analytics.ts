import { Router } from "express";
import { getAuth } from "@clerk/express";
import { eq, sql } from "drizzle-orm";
import { db, resellersTable, subscribersTable } from "@workspace/db";

const router = Router();

// GET /api/analytics
router.get("/", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

    const reseller = await db.query.resellersTable.findFirst({
      where: eq(resellersTable.clerkUserId, userId),
    });
    if (!reseller) {
      res.json({
        totalSubscribers: 0, activeSubscribers: 0, expiringSubscribers: 0,
        expiredSubscribers: 0, totalRevenue: 0, monthlyRevenue: 0,
        recentSignups: 0, planBreakdown: [],
      });
      return;
    }

    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const rows = await db.query.subscribersTable.findMany({
      where: eq(subscribersTable.resellerId, reseller.id),
    });

    let active = 0, expiring = 0, expired = 0;
    for (const r of rows) {
      const renewal = new Date(r.renewalDate);
      const diffDays = Math.ceil((renewal.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays < 0) expired++;
      else if (diffDays <= 7) expiring++;
      else active++;
    }

    const recentSignups = rows.filter(
      (r) => new Date(r.createdAt) >= thirtyDaysAgo,
    ).length;

    // Plan breakdown
    const planMap = new Map<string, number>();
    for (const r of rows) {
      planMap.set(r.plan, (planMap.get(r.plan) ?? 0) + 1);
    }
    const planBreakdown = Array.from(planMap.entries()).map(([plan, count]) => ({ plan, count }));

    res.json({
      totalSubscribers: rows.length,
      activeSubscribers: active,
      expiringSubscribers: expiring,
      expiredSubscribers: expired,
      totalRevenue: 0,
      monthlyRevenue: 0,
      recentSignups,
      planBreakdown,
    });
  } catch (err) {
    req.log.error({ err }, "getAnalytics error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
