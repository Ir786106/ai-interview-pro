import { Router, type IRouter } from "express";
import * as quizController from "../controllers/quiz.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const router: IRouter = Router();

router.use(authMiddleware);

router.post("/generate", quizController.generateQuiz);
router.post("/answer", quizController.submitQuizAnswer);
router.get("/:sessionId/results", quizController.getQuizResults);

export default router;
