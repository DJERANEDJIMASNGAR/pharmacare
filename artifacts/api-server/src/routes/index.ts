import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import medicamentsRouter from "./medicaments";
import stocksRouter from "./stocks";
import fournisseursRouter from "./fournisseurs";
import clientsRouter from "./clients";
import ventesRouter from "./ventes";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(medicamentsRouter);
router.use(stocksRouter);
router.use(fournisseursRouter);
router.use(clientsRouter);
router.use(ventesRouter);
router.use(dashboardRouter);

export default router;
