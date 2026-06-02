import { Router } from "express";
import { getAuth } from "@clerk/express";
import { eq, and, ilike, or } from "drizzle-orm";
import { db, resellersTable, subscribersTable } from "@workspace/db";

const router = Router();

function computeStatus(renewalDate: string): "active" | "expiring" | "expired" {
  const now = new Date();
  const renewal = new Date(renewalDate);
  const diffDays = Math.ceil((renewal.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return "expired";
  if (diffDays <= 7) return "expiring";
  return "active";
}

async function getResellerId(clerkUserId: string): Promise<number | null> {
  const r = await db.query.resellersTable.findFirst({
    where: eq(resellersTable.clerkUserId, clerkUserId),
  });
  return r?.id ?? null;
}

// GET /api/subscribers
router.get("/", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const resellerId = await getResellerId(userId);
    if (!resellerId) { res.json([]); return; }

    const { status, search } = req.query as { status?: string; search?: string };

    let rows = await db.query.subscribersTable.findMany({
      where: and(
        eq(subscribersTable.resellerId, resellerId),
        search
          ? or(
              ilike(subscribersTable.name, `%${search}%`),
              ilike(subscribersTable.contactEmail, `%${search}%`),
            )
          : undefined,
      ),
      orderBy: (t, { desc }) => [desc(t.createdAt)],
    });

    // Recompute status
    rows = rows.map((r) => ({ ...r, status: computeStatus(r.renewalDate) }));

    if (status && status !== "all") {
      rows = rows.filter((r) => r.status === status);
    }

    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "listSubscribers error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/subscribers
router.post("/", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const resellerId = await getResellerId(userId);
    if (!resellerId) { res.status(400).json({ error: "Reseller account not found" }); return; }

    const { name, contactEmail, contactPhone, plan, startDate, renewalDate, notes } = req.body as {
      name: string; contactEmail: string; contactPhone?: string; plan: string;
      startDate: string; renewalDate: string; notes?: string;
    };

    const status = computeStatus(renewalDate);
    const [subscriber] = await db
      .insert(subscribersTable)
      .values({ resellerId, name, contactEmail, contactPhone, plan, startDate, renewalDate, status, notes })
      .returning();

    res.status(201).json(subscriber);
  } catch (err) {
    req.log.error({ err }, "createSubscriber error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/subscribers/export
router.get("/export", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const resellerId = await getResellerId(userId);
    if (!resellerId) { res.status(200).send("name,email,phone,plan,startDate,renewalDate,status\n"); return; }

    const rows = await db.query.subscribersTable.findMany({
      where: eq(subscribersTable.resellerId, resellerId),
      orderBy: (t, { asc }) => [asc(t.name)],
    });

    const header = "name,email,phone,plan,startDate,renewalDate,status";
    const lines = rows.map((r) =>
      [r.name, r.contactEmail, r.contactPhone ?? "", r.plan, r.startDate, r.renewalDate, computeStatus(r.renewalDate)]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    );

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=subscribers.csv");
    res.send([header, ...lines].join("\n"));
  } catch (err) {
    req.log.error({ err }, "exportSubscribers error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/subscribers/:id
router.get("/:id", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const resellerId = await getResellerId(userId);
    if (!resellerId) { res.status(404).json({ error: "Not found" }); return; }

    const id = Number(req.params.id);
    const subscriber = await db.query.subscribersTable.findFirst({
      where: and(eq(subscribersTable.id, id), eq(subscribersTable.resellerId, resellerId)),
    });
    if (!subscriber) { res.status(404).json({ error: "Not found" }); return; }
    res.json({ ...subscriber, status: computeStatus(subscriber.renewalDate) });
  } catch (err) {
    req.log.error({ err }, "getSubscriber error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/subscribers/:id
router.put("/:id", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const resellerId = await getResellerId(userId);
    if (!resellerId) { res.status(404).json({ error: "Not found" }); return; }

    const id = Number(req.params.id);
    const { name, contactEmail, contactPhone, plan, startDate, renewalDate, notes } = req.body as {
      name?: string; contactEmail?: string; contactPhone?: string; plan?: string;
      startDate?: string; renewalDate?: string; notes?: string;
    };

    const existing = await db.query.subscribersTable.findFirst({
      where: and(eq(subscribersTable.id, id), eq(subscribersTable.resellerId, resellerId)),
    });
    if (!existing) { res.status(404).json({ error: "Not found" }); return; }

    const newRenewalDate = renewalDate ?? existing.renewalDate;
    const status = computeStatus(newRenewalDate);

    const [updated] = await db
      .update(subscribersTable)
      .set({ name, contactEmail, contactPhone, plan, startDate, renewalDate, status, notes })
      .where(and(eq(subscribersTable.id, id), eq(subscribersTable.resellerId, resellerId)))
      .returning();

    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "updateSubscriber error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/subscribers/:id
router.delete("/:id", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const resellerId = await getResellerId(userId);
    if (!resellerId) { res.status(404).json({ error: "Not found" }); return; }

    const id = Number(req.params.id);
    await db
      .delete(subscribersTable)
      .where(and(eq(subscribersTable.id, id), eq(subscribersTable.resellerId, resellerId)));

    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "deleteSubscriber error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
