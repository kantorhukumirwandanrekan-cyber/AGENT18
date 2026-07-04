import { Router, type IRouter } from "express";
import healthRouter from "./health";
import pesertaRouter from "./peserta";
import statsRouter from "./stats";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/peserta", pesertaRouter);
router.use("/stats", statsRouter);
router.use("/admin", adminRouter);

export default router;
