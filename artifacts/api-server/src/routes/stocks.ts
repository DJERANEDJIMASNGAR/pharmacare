import { Router, type IRouter } from "express";
import { db, stockMouvementsTable, medicamentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateStockMouvementBody,
  ListStocksQueryParams,
} from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();

router.use(authMiddleware);

router.get("/stocks", async (req, res): Promise<void> => {
  const qp = ListStocksQueryParams.safeParse(req.query);
  const params = qp.success ? qp.data : {};

  const mouvements = await db
    .select({
      id: stockMouvementsTable.id,
      medicamentId: stockMouvementsTable.medicamentId,
      medicamentNom: medicamentsTable.nom,
      type: stockMouvementsTable.type,
      quantite: stockMouvementsTable.quantite,
      motif: stockMouvementsTable.motif,
      dateOperation: stockMouvementsTable.dateOperation,
      createdAt: stockMouvementsTable.createdAt,
    })
    .from(stockMouvementsTable)
    .leftJoin(medicamentsTable, eq(stockMouvementsTable.medicamentId, medicamentsTable.id))
    .orderBy(stockMouvementsTable.dateOperation);

  let filtered = mouvements;
  if (params.medicamentId) {
    filtered = filtered.filter(m => m.medicamentId === params.medicamentId);
  }
  if (params.type) {
    filtered = filtered.filter(m => m.type === params.type);
  }

  res.json(filtered.map(m => ({
    id: m.id,
    medicamentId: m.medicamentId,
    medicamentNom: m.medicamentNom ?? null,
    type: m.type,
    quantite: m.quantite,
    motif: m.motif ?? null,
    dateOperation: m.dateOperation.toISOString(),
    createdAt: m.createdAt.toISOString(),
  })));
});

router.post("/stocks", async (req, res): Promise<void> => {
  const parsed = CreateStockMouvementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { medicamentId, type, quantite, motif } = parsed.data;

  const [med] = await db.select().from(medicamentsTable).where(eq(medicamentsTable.id, medicamentId));
  if (!med) {
    res.status(404).json({ error: "Médicament non trouvé" });
    return;
  }

  let newQuantite = med.quantite;
  if (type === "entree") newQuantite += quantite;
  else if (type === "sortie") newQuantite -= quantite;
  else newQuantite = quantite;

  if (newQuantite < 0) {
    res.status(400).json({ error: "Stock insuffisant" });
    return;
  }

  await db.update(medicamentsTable).set({ quantite: newQuantite }).where(eq(medicamentsTable.id, medicamentId));

  const [mouvement] = await db.insert(stockMouvementsTable).values({
    medicamentId,
    type,
    quantite,
    motif: motif ?? null,
  }).returning();

  res.status(201).json({
    id: mouvement.id,
    medicamentId: mouvement.medicamentId,
    medicamentNom: med.nom,
    type: mouvement.type,
    quantite: mouvement.quantite,
    motif: mouvement.motif ?? null,
    dateOperation: mouvement.dateOperation.toISOString(),
    createdAt: mouvement.createdAt.toISOString(),
  });
});

router.get("/stocks/alerts", async (_req, res): Promise<void> => {
  const meds = await db.select().from(medicamentsTable);
  const today = new Date().toISOString().split("T")[0];
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  const thirtyDaysStr = thirtyDaysFromNow.toISOString().split("T")[0];

  const formatMed = (m: typeof medicamentsTable.$inferSelect) => ({
    id: m.id,
    nom: m.nom,
    categorie: m.categorie,
    description: m.description ?? null,
    prixAchat: parseFloat(m.prixAchat),
    prixVente: parseFloat(m.prixVente),
    quantite: m.quantite,
    seuilAlerte: m.seuilAlerte,
    dateExpiration: m.dateExpiration,
    codeBarres: m.codeBarres ?? null,
    fabricant: m.fabricant ?? null,
    createdAt: m.createdAt.toISOString(),
  });

  res.json({
    ruptureStock: meds.filter(m => m.quantite === 0).map(formatMed),
    stockFaible: meds.filter(m => m.quantite > 0 && m.quantite <= m.seuilAlerte).map(formatMed),
    expires: meds.filter(m => m.dateExpiration < today).map(formatMed),
    expirantBientot: meds.filter(m => m.dateExpiration >= today && m.dateExpiration <= thirtyDaysStr).map(formatMed),
  });
});

export default router;
