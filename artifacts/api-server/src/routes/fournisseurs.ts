import { Router, type IRouter } from "express";
import { db, fournisseursTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateFournisseurBody,
  UpdateFournisseurBody,
  GetFournisseurParams,
  UpdateFournisseurParams,
  DeleteFournisseurParams,
} from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();

router.use(authMiddleware);

function formatFournisseur(f: typeof fournisseursTable.$inferSelect) {
  return {
    id: f.id,
    nom: f.nom,
    telephone: f.telephone ?? null,
    adresse: f.adresse ?? null,
    email: f.email ?? null,
    createdAt: f.createdAt.toISOString(),
  };
}

router.get("/fournisseurs", async (_req, res): Promise<void> => {
  const fournisseurs = await db.select().from(fournisseursTable).orderBy(fournisseursTable.nom);
  res.json(fournisseurs.map(formatFournisseur));
});

router.post("/fournisseurs", async (req, res): Promise<void> => {
  const parsed = CreateFournisseurBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [f] = await db.insert(fournisseursTable).values(parsed.data).returning();
  res.status(201).json(formatFournisseur(f));
});

router.get("/fournisseurs/:id", async (req, res): Promise<void> => {
  const params = GetFournisseurParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [f] = await db.select().from(fournisseursTable).where(eq(fournisseursTable.id, params.data.id));
  if (!f) {
    res.status(404).json({ error: "Fournisseur non trouvé" });
    return;
  }
  res.json(formatFournisseur(f));
});

router.patch("/fournisseurs/:id", async (req, res): Promise<void> => {
  const params = UpdateFournisseurParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateFournisseurBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [f] = await db.update(fournisseursTable).set(parsed.data).where(eq(fournisseursTable.id, params.data.id)).returning();
  if (!f) {
    res.status(404).json({ error: "Fournisseur non trouvé" });
    return;
  }
  res.json(formatFournisseur(f));
});

router.delete("/fournisseurs/:id", async (req, res): Promise<void> => {
  const params = DeleteFournisseurParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [f] = await db.delete(fournisseursTable).where(eq(fournisseursTable.id, params.data.id)).returning();
  if (!f) {
    res.status(404).json({ error: "Fournisseur non trouvé" });
    return;
  }
  res.sendStatus(204);
});

export default router;
