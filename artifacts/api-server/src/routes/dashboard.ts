import { Router, type IRouter } from "express";
import { db, medicamentsTable, ventesTable, clientsTable, fournisseursTable, venteItemsTable } from "@workspace/db";
import { eq, gte, sql } from "drizzle-orm";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();

router.use(authMiddleware);

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const meds = await db.select().from(medicamentsTable);
  const ventes = await db.select().from(ventesTable);
  const clients = await db.select().from(clientsTable);
  const fournisseurs = await db.select().from(fournisseursTable);

  const today = new Date().toISOString().split("T")[0];
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  const thirtyDaysStr = thirtyDaysFromNow.toISOString().split("T")[0];

  const alertesStock =
    meds.filter(m => m.quantite === 0).length +
    meds.filter(m => m.quantite > 0 && m.quantite <= m.seuilAlerte).length +
    meds.filter(m => m.dateExpiration < today || (m.dateExpiration >= today && m.dateExpiration <= thirtyDaysStr)).length;

  const chiffreAffaires = ventes.reduce((sum, v) => sum + parseFloat(v.montantTotal), 0);

  res.json({
    totalMedicaments: meds.length,
    totalVentes: ventes.length,
    chiffreAffaires,
    totalClients: clients.length,
    totalFournisseurs: fournisseurs.length,
    alertesStock,
  });
});

router.get("/dashboard/ventes-evolution", async (_req, res): Promise<void> => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const ventes = await db
    .select()
    .from(ventesTable)
    .where(gte(ventesTable.dateVente, thirtyDaysAgo));

  const byDay = new Map<string, { montant: number; count: number }>();
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    byDay.set(key, { montant: 0, count: 0 });
  }

  for (const v of ventes) {
    const key = v.dateVente.toISOString().split("T")[0];
    const existing = byDay.get(key) ?? { montant: 0, count: 0 };
    byDay.set(key, {
      montant: existing.montant + parseFloat(v.montantTotal),
      count: existing.count + 1,
    });
  }

  const result = Array.from(byDay.entries()).map(([date, data]) => ({
    date,
    montant: data.montant,
    nombreVentes: data.count,
  }));

  res.json(result);
});

router.get("/dashboard/top-medicaments", async (_req, res): Promise<void> => {
  const itemRows = await db
    .select({
      medicamentId: venteItemsTable.medicamentId,
      medicamentNom: medicamentsTable.nom,
      quantite: venteItemsTable.quantite,
      prixUnitaire: venteItemsTable.prixUnitaire,
    })
    .from(venteItemsTable)
    .leftJoin(medicamentsTable, eq(venteItemsTable.medicamentId, medicamentsTable.id));

  const totals = new Map<number, { nom: string; quantiteVendue: number; chiffreAffaires: number }>();
  for (const item of itemRows) {
    const existing = totals.get(item.medicamentId) ?? { nom: item.medicamentNom ?? "Inconnu", quantiteVendue: 0, chiffreAffaires: 0 };
    totals.set(item.medicamentId, {
      nom: existing.nom,
      quantiteVendue: existing.quantiteVendue + item.quantite,
      chiffreAffaires: existing.chiffreAffaires + item.quantite * parseFloat(item.prixUnitaire),
    });
  }

  const sorted = Array.from(totals.entries())
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => b.quantiteVendue - a.quantiteVendue)
    .slice(0, 10);

  res.json(sorted);
});

router.get("/dashboard/categories-repartition", async (_req, res): Promise<void> => {
  const meds = await db.select().from(medicamentsTable);

  const byCategorie = new Map<string, number>();
  for (const m of meds) {
    byCategorie.set(m.categorie, (byCategorie.get(m.categorie) ?? 0) + 1);
  }

  const total = meds.length;
  const result = Array.from(byCategorie.entries()).map(([categorie, nombre]) => ({
    categorie,
    nombre,
    pourcentage: total > 0 ? Math.round((nombre / total) * 100 * 10) / 10 : 0,
  }));

  res.json(result);
});

export default router;
