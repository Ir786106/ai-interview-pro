import { Router, type IRouter } from "express";
import * as writtenController from "../controllers/written.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const router: IRouter = Router();

router.use(authMiddleware);

router.post("/generate", writtenController.generateWritten);
router.post("/submit-code", writtenController.submitCode);
router.post("/submit-answer", writtenController.submitWrittenAnswer);
router.post("/finish", writtenController.finishWrittenStage);

export default router;
