import { pgTable, text, serial, timestamp, numeric, integer, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const medicamentsTable = pgTable("medicaments", {
  id: serial("id").primaryKey(),
  nom: text("nom").notNull(),
  categorie: text("categorie").notNull(),
  description: text("description"),
  prixAchat: numeric("prix_achat", { precision: 10, scale: 2 }).notNull(),
  prixVente: numeric("prix_vente", { precision: 10, scale: 2 }).notNull(),
  quantite: integer("quantite").notNull().default(0),
  seuilAlerte: integer("seuil_alerte").notNull().default(10),
  dateExpiration: date("date_expiration", { mode: "string" }).notNull(),
  codeBarres: text("code_barres"),
  fabricant: text("fabricant"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertMedicamentSchema = createInsertSchema(medicamentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMedicament = z.infer<typeof insertMedicamentSchema>;
export type Medicament = typeof medicamentsTable.$inferSelect;
