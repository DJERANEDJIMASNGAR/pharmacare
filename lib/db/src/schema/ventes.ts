import { pgTable, text, serial, timestamp, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { clientsTable } from "./clients";
import { usersTable } from "./users";
import { medicamentsTable } from "./medicaments";

export const ventesTable = pgTable("ventes", {
  id: serial("id").primaryKey(),
  numeroFacture: text("numero_facture").notNull().unique(),
  dateVente: timestamp("date_vente", { withTimezone: true }).notNull().defaultNow(),
  clientId: integer("client_id").references(() => clientsTable.id),
  userId: integer("user_id").references(() => usersTable.id),
  montantTotal: numeric("montant_total", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const venteItemsTable = pgTable("vente_items", {
  id: serial("id").primaryKey(),
  venteId: integer("vente_id").notNull().references(() => ventesTable.id),
  medicamentId: integer("medicament_id").notNull().references(() => medicamentsTable.id),
  quantite: integer("quantite").notNull(),
  prixUnitaire: numeric("prix_unitaire", { precision: 10, scale: 2 }).notNull(),
});

export const insertVenteSchema = createInsertSchema(ventesTable).omit({ id: true, createdAt: true, dateVente: true });
export const insertVenteItemSchema = createInsertSchema(venteItemsTable).omit({ id: true });
export type InsertVente = z.infer<typeof insertVenteSchema>;
export type InsertVenteItem = z.infer<typeof insertVenteItemSchema>;
export type Vente = typeof ventesTable.$inferSelect;
export type VenteItem = typeof venteItemsTable.$inferSelect;
