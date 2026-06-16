import { Router, type IRouter } from "express";
import { db, ventesTable, venteItemsTable, medicamentsTable, clientsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateVenteBody,
  GetVenteParams,
  DeleteVenteParams,
  ListVentesQueryParams,
} from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();

router.use(authMiddleware);

function generateFactureNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
  return `FAC-${year}${month}${day}-${rand}`;
}

router.get("/ventes", async (req, res): Promise<void> => {
  const qp = ListVentesQueryParams.safeParse(req.query);
  const params = qp.success ? qp.data : {};

  const rows = await db
    .select({
      id: ventesTable.id,
      numeroFacture: ventesTable.numeroFacture,
      dateVente: ventesTable.dateVente,
      clientId: ventesTable.clientId,
      clientNom: clientsTable.nom,
      userId: ventesTable.userId,
      userNom: usersTable.nom,
      montantTotal: ventesTable.montantTotal,
      createdAt: ventesTable.createdAt,
    })
    .from(ventesTable)
    .leftJoin(clientsTable, eq(ventesTable.clientId, clientsTable.id))
    .leftJoin(usersTable, eq(ventesTable.userId, usersTable.id))
    .orderBy(ventesTable.dateVente);

  let filtered = rows;
  if (params.clientId) {
    filtered = filtered.filter(v => v.clientId === params.clientId);
  }

  res.json(filtered.map(v => ({
    id: v.id,
    numeroFacture: v.numeroFacture,
    dateVente: v.dateVente.toISOString(),
    clientId: v.clientId ?? null,
    clientNom: v.clientNom ?? null,
    userId: v.userId ?? null,
    userNom: v.userNom ?? null,
    montantTotal: parseFloat(v.montantTotal),
    createdAt: v.createdAt.toISOString(),
  })));
});

router.post("/ventes", async (req, res): Promise<void> => {
  const parsed = CreateVenteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { clientId, userId, items } = parsed.data;

  if (!items || items.length === 0) {
    res.status(400).json({ error: "La vente doit contenir au moins un article" });
    return;
  }

  let montantTotal = 0;
  const itemsWithPrice: { medicamentId: number; quantite: number; prixUnitaire: number }[] = [];

  for (const item of items) {
    const [med] = await db.select().from(medicamentsTable).where(eq(medicamentsTable.id, item.medicamentId));
    if (!med) {
      res.status(404).json({ error: `Médicament ${item.medicamentId} non trouvé` });
      return;
    }
    if (med.quantite < item.quantite) {
      res.status(400).json({ error: `Stock insuffisant pour ${med.nom}` });
      return;
    }
    const prixUnitaire = parseFloat(med.prixVente);
    montantTotal += prixUnitaire * item.quantite;
    itemsWithPrice.push({ medicamentId: item.medicamentId, quantite: item.quantite, prixUnitaire });
  }

  const numeroFacture = generateFactureNumber();
  const [vente] = await db.insert(ventesTable).values({
    numeroFacture,
    clientId: clientId ?? null,
    userId: userId ?? null,
    montantTotal: String(montantTotal),
  }).returning();

  for (const item of itemsWithPrice) {
    await db.insert(venteItemsTable).values({
      venteId: vente.id,
      medicamentId: item.medicamentId,
      quantite: item.quantite,
      prixUnitaire: String(item.prixUnitaire),
    });

    await db.update(medicamentsTable)
      .set({ quantite: (await db.select().from(medicamentsTable).where(eq(medicamentsTable.id, item.medicamentId)))[0].quantite - item.quantite })
      .where(eq(medicamentsTable.id, item.medicamentId));
  }

  let clientNom: string | null = null;
  if (clientId) {
    const [c] = await db.select().from(clientsTable).where(eq(clientsTable.id, clientId));
    clientNom = c?.nom ?? null;
  }

  res.status(201).json({
    id: vente.id,
    numeroFacture: vente.numeroFacture,
    dateVente: vente.dateVente.toISOString(),
    clientId: vente.clientId ?? null,
    clientNom,
    userId: vente.userId ?? null,
    userNom: null,
    montantTotal: parseFloat(vente.montantTotal),
    createdAt: vente.createdAt.toISOString(),
  });
});

router.get("/ventes/:id", async (req, res): Promise<void> => {
  const params = GetVenteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [v] = await db
    .select({
      id: ventesTable.id,
      numeroFacture: ventesTable.numeroFacture,
      dateVente: ventesTable.dateVente,
      clientId: ventesTable.clientId,
      clientNom: clientsTable.nom,
      userId: ventesTable.userId,
      userNom: usersTable.nom,
      montantTotal: ventesTable.montantTotal,
      createdAt: ventesTable.createdAt,
    })
    .from(ventesTable)
    .leftJoin(clientsTable, eq(ventesTable.clientId, clientsTable.id))
    .leftJoin(usersTable, eq(ventesTable.userId, usersTable.id))
    .where(eq(ventesTable.id, params.data.id));

  if (!v) {
    res.status(404).json({ error: "Vente non trouvée" });
    return;
  }

  const itemRows = await db
    .select({
      medicamentId: venteItemsTable.medicamentId,
      medicamentNom: medicamentsTable.nom,
      quantite: venteItemsTable.quantite,
      prixUnitaire: venteItemsTable.prixUnitaire,
    })
    .from(venteItemsTable)
    .leftJoin(medicamentsTable, eq(venteItemsTable.medicamentId, medicamentsTable.id))
    .where(eq(venteItemsTable.venteId, params.data.id));

  res.json({
    id: v.id,
    numeroFacture: v.numeroFacture,
    dateVente: v.dateVente.toISOString(),
    clientId: v.clientId ?? null,
    clientNom: v.clientNom ?? null,
    userId: v.userId ?? null,
    userNom: v.userNom ?? null,
    montantTotal: parseFloat(v.montantTotal),
    items: itemRows.map(i => ({
      medicamentId: i.medicamentId,
      medicamentNom: i.medicamentNom ?? null,
      quantite: i.quantite,
      prixUnitaire: parseFloat(i.prixUnitaire),
    })),
    createdAt: v.createdAt.toISOString(),
  });
});

router.delete("/ventes/:id", async (req, res): Promise<void> => {
  const params = DeleteVenteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(venteItemsTable).where(eq(venteItemsTable.venteId, params.data.id));
  const [v] = await db.delete(ventesTable).where(eq(ventesTable.id, params.data.id)).returning();
  if (!v) {
    res.status(404).json({ error: "Vente non trouvée" });
    return;
  }
  res.sendStatus(204);
});

export default router;
