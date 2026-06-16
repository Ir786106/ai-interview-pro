import { Router, type IRouter } from "express";
import * as quizController from "../controllers/quiz.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { requirePro } from "../middleware/subscription.middleware";

const router: IRouter = Router();

router.use(authMiddleware);
router.use(requirePro);

router.post("/generate", quizController.generateAptitude);
router.post("/answer", quizController.submitAptitudeAnswer);
router.get("/:sessionId/results", quizController.getAptitudeResults);

export default router;
