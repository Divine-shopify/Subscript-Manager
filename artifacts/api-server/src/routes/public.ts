import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, resellersTable, subscribersTable, inboxTable } from "@workspace/db";
import { randomBytes } from "crypto";

const router = Router();

function computeStatus(renewalDate: string): "active" | "expiring" | "expired" {
  const now = new Date();
  const renewal = new Date(renewalDate);
  const diffDays = Math.ceil((renewal.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return "expired";
  if (diffDays <= 7) return "expiring";
  return "active";
}

// GET /api/public/signup/:token
router.get("/signup/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const reseller = await db.query.resellersTable.findFirst({
      where: eq(resellersTable.signupToken, token),
    });
    if (!reseller) { res.status(404).json({ error: "Invalid signup link" }); return; }
    res.json({ businessName: reseller.businessName });
  } catch (err) {
    req.log.error({ err }, "getSignupPage error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/public/signup/:token
router.post("/signup/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const reseller = await db.query.resellersTable.findFirst({
      where: eq(resellersTable.signupToken, token),
    });
    if (!reseller) { res.status(404).json({ error: "Invalid signup link" }); return; }

    const { name, email, phone, plan } = req.body as {
      name: string; email: string; phone?: string; plan: string;
    };

    const today = new Date().toISOString().split("T")[0]!;
    const renewalDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]!;
    const status = computeStatus(renewalDate);

    await db.insert(subscribersTable).values({
      resellerId: reseller.id,
      name,
      contactEmail: email,
      contactPhone: phone,
      plan,
      startDate: today,
      renewalDate,
      status,
    });

    // Add to inbox
    await db.insert(inboxTable).values({
      resellerId: reseller.id,
      subscriberName: name,
      subscriberEmail: email,
    });

    res.status(201).json({ message: "Signed up successfully" });
  } catch (err) {
    req.log.error({ err }, "publicSignup error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
