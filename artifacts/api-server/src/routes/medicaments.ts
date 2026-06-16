import { Router, type IRouter } from "express";
import { db, medicamentsTable } from "@workspace/db";
import { eq, ilike, or, and, lte, lt } from "drizzle-orm";
import {
  CreateMedicamentBody,
  UpdateMedicamentBody,
  GetMedicamentParams,
  UpdateMedicamentParams,
  DeleteMedicamentParams,
  ListMedicamentsQueryParams,
} from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();

router.use(authMiddleware);

function formatMedicament(m: typeof medicamentsTable.$inferSelect) {
  return {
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
  };
}

router.get("/medicaments", async (req, res): Promise<void> => {
  const qp = ListMedicamentsQueryParams.safeParse(req.query);
  const params = qp.success ? qp.data : {};

  let meds = await db.select().from(medicamentsTable).orderBy(medicamentsTable.nom);

  if (params.search) {
    const s = params.search.toLowerCase();
    meds = meds.filter(m => m.nom.toLowerCase().includes(s) || m.categorie.toLowerCase().includes(s));
  }
  if (params.categorie) {
    meds = meds.filter(m => m.categorie === params.categorie);
  }
  if (params.lowStock) {
    meds = meds.filter(m => m.quantite <= m.seuilAlerte && m.quantite > 0);
  }
  if (params.expiringSoon) {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    const limit = thirtyDaysFromNow.toISOString().split("T")[0];
    meds = meds.filter(m => m.dateExpiration <= limit);
  }

  res.json(meds.map(formatMedicament));
});

router.post("/medicaments", async (req, res): Promise<void> => {
  const parsed = CreateMedicamentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [med] = await db.insert(medicamentsTable).values({
    ...parsed.data,
    prixAchat: String(parsed.data.prixAchat),
    prixVente: String(parsed.data.prixVente),
    seuilAlerte: parsed.data.seuilAlerte ?? 10,
  }).returning();
  res.status(201).json(formatMedicament(med));
});

router.get("/medicaments/:id", async (req, res): Promise<void> => {
  const params = GetMedicamentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [med] = await db.select().from(medicamentsTable).where(eq(medicamentsTable.id, params.data.id));
  if (!med) {
    res.status(404).json({ error: "Médicament non trouvé" });
    return;
  }
  res.json(formatMedicament(med));
});

router.patch("/medicaments/:id", async (req, res): Promise<void> => {
  const params = UpdateMedicamentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateMedicamentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.prixAchat !== undefined) updateData.prixAchat = String(parsed.data.prixAchat);
  if (parsed.data.prixVente !== undefined) updateData.prixVente = String(parsed.data.prixVente);

  const [med] = await db.update(medicamentsTable).set(updateData).where(eq(medicamentsTable.id, params.data.id)).returning();
  if (!med) {
    res.status(404).json({ error: "Médicament non trouvé" });
    return;
  }
  res.json(formatMedicament(med));
});

router.delete("/medicaments/:id", async (req, res): Promise<void> => {
  const params = DeleteMedicamentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [med] = await db.delete(medicamentsTable).where(eq(medicamentsTable.id, params.data.id)).returning();
  if (!med) {
    res.status(404).json({ error: "Médicament non trouvé" });
    return;
  }
  res.sendStatus(204);
});

export default router;
