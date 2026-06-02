import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const resellersTable = pgTable("resellers", {
  id: serial("id").primaryKey(),
  clerkUserId: text("clerk_user_id").notNull().unique(),
  businessName: text("business_name").notNull(),
  email: text("email").notNull(),
  signupToken: text("signup_token").notNull().unique(),
  apiKey: text("api_key").notNull().unique(),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status"),
  subscriptionPlan: text("subscription_plan"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertResellerSchema = createInsertSchema(resellersTable).omit({
  id: true,
  createdAt: true,
});
export type InsertReseller = z.infer<typeof insertResellerSchema>;
export type Reseller = typeof resellersTable.$inferSelect;
