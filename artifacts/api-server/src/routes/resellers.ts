import { Router } from "express";
import { getAuth } from "@clerk/express";
import { eq } from "drizzle-orm";
import { db, resellersTable } from "@workspace/db";
import { randomBytes } from "crypto";

const router = Router();

function generateToken(): string {
  return randomBytes(16).toString("hex");
}

async function getOrCreateReseller(clerkUserId: string, email: string) {
  let reseller = await db.query.resellersTable.findFirst({
    where: eq(resellersTable.clerkUserId, clerkUserId),
  });
  if (!reseller) {
    const [created] = await db
      .insert(resellersTable)
      .values({
        clerkUserId,
        businessName: email.split("@")[0] ?? "My Business",
        email,
        signupToken: generateToken(),
        apiKey: `sk_${generateToken()}`,
      })
      .returning();
    reseller = created;
  }
  return reseller;
}

// GET /api/resellers/me
router.get("/me", async (req, res) => {
  try {
    const { userId, sessionClaims } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const email = (sessionClaims?.email as string) ?? "";
    const reseller = await getOrCreateReseller(userId, email);
    res.json(reseller);
  } catch (err) {
    req.log.error({ err }, "getMyReseller error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/resellers/me
router.put("/me", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const { businessName, email } = req.body as { businessName?: string; email?: string };
    const existing = await db.query.resellersTable.findFirst({
      where: eq(resellersTable.clerkUserId, userId),
    });
    if (!existing) { res.status(404).json({ error: "Not found" }); return; }
    const [updated] = await db
      .update(resellersTable)
      .set({ ...(businessName && { businessName }), ...(email && { email }) })
      .where(eq(resellersTable.clerkUserId, userId))
      .returning();
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "updateMyReseller error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/resellers/me/api-key
router.post("/me/api-key", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const [updated] = await db
      .update(resellersTable)
      .set({ apiKey: `sk_${generateToken()}` })
      .where(eq(resellersTable.clerkUserId, userId))
      .returning();
    res.json({ apiKey: updated.apiKey });
  } catch (err) {
    req.log.error({ err }, "regenerateApiKey error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
