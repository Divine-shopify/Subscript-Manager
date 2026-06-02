import { Router } from "express";
import { getAuth } from "@clerk/express";
import { eq, and } from "drizzle-orm";
import { db, resellersTable, inboxTable } from "@workspace/db";

const router = Router();

async function getResellerId(clerkUserId: string): Promise<number | null> {
  const r = await db.query.resellersTable.findFirst({
    where: eq(resellersTable.clerkUserId, clerkUserId),
  });
  return r?.id ?? null;
}

// GET /api/inbox
router.get("/", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const resellerId = await getResellerId(userId);
    if (!resellerId) { res.json([]); return; }

    const items = await db.query.inboxTable.findMany({
      where: eq(inboxTable.resellerId, resellerId),
      orderBy: (t, { desc }) => [desc(t.createdAt)],
    });
    res.json(items);
  } catch (err) {
    req.log.error({ err }, "listInboxSignups error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/inbox/:id/read
router.post("/:id/read", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const resellerId = await getResellerId(userId);
    if (!resellerId) { res.status(404).json({ error: "Not found" }); return; }

    const id = Number(req.params.id);
    const [updated] = await db
      .update(inboxTable)
      .set({ readAt: new Date() })
      .where(and(eq(inboxTable.id, id), eq(inboxTable.resellerId, resellerId)))
      .returning();

    if (!updated) { res.status(404).json({ error: "Not found" }); return; }
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "markInboxRead error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
