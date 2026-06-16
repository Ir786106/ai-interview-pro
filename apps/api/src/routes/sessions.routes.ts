import { Router, type IRouter } from "express";
import * as sessionsController from "../controllers/sessions.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const router: IRouter = Router();

router.use(authMiddleware);

router.post("/start", sessionsController.startSession);
router.get("/history", sessionsController.getHistory);
router.get("/:id", sessionsController.getSession);
router.patch("/:id/advance", sessionsController.advanceStage);
router.delete("/:id/abandon", sessionsController.abandonSession);

export default router;
