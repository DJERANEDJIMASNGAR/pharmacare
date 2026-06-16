import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { medicamentsTable } from "./medicaments";

export const stockMouvementsTable = pgTable("stock_mouvements", {
  id: serial("id").primaryKey(),
  medicamentId: integer("medicament_id").notNull().references(() => medicamentsTable.id),
  type: text("type").notNull(),
  quantite: integer("quantite").notNull(),
  motif: text("motif"),
  dateOperation: timestamp("date_operation", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStockMouvementSchema = createInsertSchema(stockMouvementsTable).omit({ id: true, createdAt: true, dateOperation: true });
export type InsertStockMouvement = z.infer<typeof insertStockMouvementSchema>;
export type StockMouvement = typeof stockMouvementsTable.$inferSelect;
