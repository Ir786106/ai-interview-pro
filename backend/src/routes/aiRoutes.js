import express from "express";
import { protect } from "../middleware/auth.js";
import { generateQuestions, evaluateAnswer } from "../services/ollamaService.js";

const router = express.Router();

router.post("/questions", protect, async (req, res, next) => {
  try {
    const questions = await generateQuestions(req.body);
    res.json({ questions });
  } catch (error) {
    next(error);
  }
});

router.post("/evaluate", protect, async (req, res, next) => {
  try {
    const evaluation = await evaluateAnswer(req.body);
    res.json({ evaluation });
  } catch (error) {
    next(error);
  }
});

export default router;
