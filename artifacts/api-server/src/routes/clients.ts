import { Router, type IRouter } from "express";
import { db, clientsTable, ventesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateClientBody,
  UpdateClientBody,
  GetClientParams,
  UpdateClientParams,
  DeleteClientParams,
  ListClientsQueryParams,
} from "@workspace/api-zod";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();

router.use(authMiddleware);

function formatClient(c: typeof clientsTable.$inferSelect, totalAchats?: number) {
  return {
    id: c.id,
    nom: c.nom,
    telephone: c.telephone ?? null,
    email: c.email ?? null,
    adresse: c.adresse ?? null,
    totalAchats: totalAchats ?? null,
    createdAt: c.createdAt.toISOString(),
  };
}

router.get("/clients", async (req, res): Promise<void> => {
  const qp = ListClientsQueryParams.safeParse(req.query);
  const params = qp.success ? qp.data : {};

  let clients = await db.select().from(clientsTable).orderBy(clientsTable.nom);

  if (params.search) {
    const s = params.search.toLowerCase();
    clients = clients.filter(c =>
      c.nom.toLowerCase().includes(s) ||
      (c.telephone && c.telephone.includes(s)) ||
      (c.email && c.email.toLowerCase().includes(s))
    );
  }

  const ventes = await db.select().from(ventesTable);
  const totals = new Map<number, number>();
  for (const v of ventes) {
    if (v.clientId) {
      totals.set(v.clientId, (totals.get(v.clientId) ?? 0) + parseFloat(v.montantTotal));
    }
  }

  res.json(clients.map(c => formatClient(c, totals.get(c.id))));
});

router.post("/clients", async (req, res): Promise<void> => {
  const parsed = CreateClientBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [c] = await db.insert(clientsTable).values(parsed.data).returning();
  res.status(201).json(formatClient(c));
});

router.get("/clients/:id", async (req, res): Promise<void> => {
  const params = GetClientParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [c] = await db.select().from(clientsTable).where(eq(clientsTable.id, params.data.id));
  if (!c) {
    res.status(404).json({ error: "Client non trouvé" });
    return;
  }

  const clientVentes = await db.select().from(ventesTable).where(eq(ventesTable.clientId, params.data.id));
  const totalAchats = clientVentes.reduce((sum, v) => sum + parseFloat(v.montantTotal), 0);

  res.json({
    ...formatClient(c, totalAchats),
    ventes: clientVentes.map(v => ({
      id: v.id,
      numeroFacture: v.numeroFacture,
      dateVente: v.dateVente.toISOString(),
      clientId: v.clientId ?? null,
      clientNom: c.nom,
      userId: v.userId ?? null,
      userNom: null,
      montantTotal: parseFloat(v.montantTotal),
      createdAt: v.createdAt.toISOString(),
    })),
  });
});

router.patch("/clients/:id", async (req, res): Promise<void> => {
  const params = UpdateClientParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateClientBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [c] = await db.update(clientsTable).set(parsed.data).where(eq(clientsTable.id, params.data.id)).returning();
  if (!c) {
    res.status(404).json({ error: "Client non trouvé" });
    return;
  }
  res.json(formatClient(c));
});

router.delete("/clients/:id", async (req, res): Promise<void> => {
  const params = DeleteClientParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [c] = await db.delete(clientsTable).where(eq(clientsTable.id, params.data.id)).returning();
  if (!c) {
    res.status(404).json({ error: "Client non trouvé" });
    return;
  }
  res.sendStatus(204);
});

export default router;
