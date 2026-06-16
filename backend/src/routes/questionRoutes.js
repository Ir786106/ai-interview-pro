import express from "express";
import { mcqBank, roleTracks } from "../data/questionBank.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/roles", (_req, res) => {
  res.json({ roles: roleTracks });
});

router.get("/mcq", protect, (req, res) => {
  const role = req.query.role || "Software Engineer";
  const difficulty = req.query.difficulty || "all";
  let questions = mcqBank.filter((q) => q.role === role || role === "All");
  if (difficulty !== "all") questions = questions.filter((q) => q.difficulty === difficulty);
  if (!questions.length) questions = mcqBank.slice(0, 6);
  res.json({
    questions: questions.map((q, index) => ({
      id: `${q.role}-${q.difficulty}-${index}`.replace(/\s+/g, "-"),
      question: q.question,
      options: q.options,
      role: q.role,
      difficulty: q.difficulty,
      competency: q.competency
    }))
  });
});

router.post("/mcq/submit", protect, (req, res) => {
  const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
  let correct = 0;
  const results = answers.map((item) => {
    const match = mcqBank.find((q, index) => `${q.role}-${q.difficulty}-${index}`.replace(/\s+/g, "-") === item.id);
    const isCorrect = Boolean(match && match.answer === item.answer);
    if (isCorrect) correct += 1;
    return {
      id: item.id,
      isCorrect,
      correctAnswer: match?.answer || "",
      competency: match?.competency || "General"
    };
  });
  const score = answers.length ? Math.round((correct / answers.length) * 100) : 0;
  res.json({ score, correct, total: answers.length, results });
});

export default router;
