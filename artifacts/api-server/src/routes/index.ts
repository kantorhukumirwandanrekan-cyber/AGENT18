import { Router, type IRouter } from "express";
import healthRouter from "./health";
import pesertaRouter from "./peserta";
import statsRouter from "./stats";
import adminRouter from "./admin";
import suaraRouter from "./suara";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/peserta", pesertaRouter);
router.use("/stats", statsRouter);
router.use("/admin", adminRouter);
// suaraRouter mounts both /hasil-pemilihan and /admin/suara
router.use(suaraRouter);

export default router;
