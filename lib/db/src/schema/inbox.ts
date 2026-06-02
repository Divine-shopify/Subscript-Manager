import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { resellersTable } from "./resellers";

export const inboxTable = pgTable("inbox", {
  id: serial("id").primaryKey(),
  resellerId: integer("reseller_id")
    .notNull()
    .references(() => resellersTable.id, { onDelete: "cascade" }),
  subscriberName: text("subscriber_name").notNull(),
  subscriberEmail: text("subscriber_email").notNull(),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInboxSchema = createInsertSchema(inboxTable).omit({
  id: true,
  createdAt: true,
});
export type InsertInbox = z.infer<typeof insertInboxSchema>;
export type InboxItem = typeof inboxTable.$inferSelect;
