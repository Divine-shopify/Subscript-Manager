import { Router, type IRouter } from "express";
import healthRouter from "./health";
import resellersRouter from "./resellers";
import subscribersRouter from "./subscribers";
import analyticsRouter from "./analytics";
import inboxRouter from "./inbox";
import billingRouter from "./billing";
import publicRouter from "./public";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/resellers", resellersRouter);
router.use("/subscribers", subscribersRouter);
router.use("/analytics", analyticsRouter);
router.use("/inbox", inboxRouter);
router.use("/billing", billingRouter);
router.use("/public", publicRouter);

export default router;
