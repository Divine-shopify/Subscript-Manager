import { Router } from "express";
import { getAuth } from "@clerk/express";
import { eq } from "drizzle-orm";
import { db, resellersTable } from "@workspace/db";

const router = Router();

const MONTHLY_PRICE_ID = process.env.STRIPE_MONTHLY_PRICE_ID ?? "";
const ANNUAL_PRICE_ID = process.env.STRIPE_ANNUAL_PRICE_ID ?? "";

function getBaseUrl(req: import("express").Request): string {
  const domains = process.env.REPLIT_DOMAINS?.split(",")[0];
  if (domains) return `https://${domains}`;
  return `${req.protocol}://${req.get("host")}`;
}

// POST /api/billing/checkout
router.post("/checkout", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

    const { plan } = req.body as { plan: "monthly" | "annual" };
    const priceId = plan === "annual" ? ANNUAL_PRICE_ID : MONTHLY_PRICE_ID;

    if (!priceId) {
      res.status(503).json({ error: "Stripe products not configured yet. Connect Stripe in Integrations." });
      return;
    }

    const { getUncachableStripeClient } = await import("../stripeClient");
    const stripe = await getUncachableStripeClient();

    const reseller = await db.query.resellersTable.findFirst({
      where: eq(resellersTable.clerkUserId, userId),
    });

    const base = getBaseUrl(req);
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      ...(reseller?.stripeCustomerId ? { customer: reseller.stripeCustomerId } : {}),
      metadata: { clerkUserId: userId, plan },
      success_url: `${base}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/`,
    });

    res.json({ url: session.url });
  } catch (err) {
    req.log.error({ err }, "createBillingCheckout error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/billing/portal
router.post("/portal", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

    const reseller = await db.query.resellersTable.findFirst({
      where: eq(resellersTable.clerkUserId, userId),
    });

    if (!reseller?.stripeCustomerId) {
      res.status(400).json({ error: "No billing account found" });
      return;
    }

    const { getUncachableStripeClient } = await import("../stripeClient");
    const stripe = await getUncachableStripeClient();
    const base = getBaseUrl(req);

    const session = await stripe.billingPortal.sessions.create({
      customer: reseller.stripeCustomerId,
      return_url: `${base}/dashboard/settings`,
    });

    res.json({ url: session.url });
  } catch (err) {
    req.log.error({ err }, "createBillingPortal error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/billing/status
router.get("/status", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

    const reseller = await db.query.resellersTable.findFirst({
      where: eq(resellersTable.clerkUserId, userId),
    });

    res.json({
      status: reseller?.subscriptionStatus ?? "inactive",
      plan: reseller?.subscriptionPlan ?? null,
      currentPeriodEnd: null,
    });
  } catch (err) {
    req.log.error({ err }, "getBillingStatus error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/donations/checkout  (mounted on /billing in router)
router.post("/donations/checkout", async (req, res) => {
  try {
    const { amount } = req.body as { amount: number };

    if (!amount || amount < 100) {
      res.status(400).json({ error: "Minimum donation is $1" });
      return;
    }

    const { getUncachableStripeClient } = await import("../stripeClient");
    const stripe = await getUncachableStripeClient();
    const base = getBaseUrl(req);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: amount,
            product_data: { name: "Subscript — Support the project" },
          },
          quantity: 1,
        },
      ],
      success_url: `${base}/?donated=true`,
      cancel_url: `${base}/`,
    });

    res.json({ url: session.url });
  } catch (err) {
    req.log.error({ err }, "createDonationCheckout error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
