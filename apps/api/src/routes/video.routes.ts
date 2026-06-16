import { Router, type IRouter } from "express";
import * as videoController from "../controllers/video.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const router: IRouter = Router();

router.use(authMiddleware);

router.post("/generate-script", videoController.generateScript);
router.post("/submit-response", videoController.submitSpeechResponse);
router.post("/monitoring-event", videoController.submitMonitoringEvent);
router.post("/finish", videoController.finishVideoStage);

export default router;
