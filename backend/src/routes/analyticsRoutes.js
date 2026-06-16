import express from "express";
import Interview from "../models/Interview.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/summary", protect, async (req, res, next) => {
  try {
    const interviews = await Interview.find({ user: req.user._id }).sort({ updatedAt: -1 });
    const completed = interviews.filter((i) => i.status === "completed");
    const scored = interviews.filter((i) => typeof i.overallScore === "number");
    const avgScore = scored.length
      ? Math.round(scored.reduce((sum, i) => sum + i.overallScore, 0) / scored.length)
      : 0;
    const competencies = {};
    interviews.forEach((interview) => {
      interview.questions.forEach((q) => {
        if (q.score !== null) {
          competencies[q.competency] = competencies[q.competency] || { total: 0, count: 0 };
          competencies[q.competency].total += q.score;
          competencies[q.competency].count += 1;
        }
      });
    });
    const competencyScores = Object.entries(competencies).map(([name, value]) => ({
      name,
      score: Math.round(value.total / value.count)
    }));

    res.json({
      totalSessions: interviews.length,
      completedSessions: completed.length,
      avgScore,
      lastScore: scored[0]?.overallScore || 0,
      competencyScores,
      recent: interviews.slice(0, 5).map((i) => ({
        id: i._id,
        title: i.title,
        role: i.role,
        status: i.status,
        overallScore: i.overallScore,
        updatedAt: i.updatedAt
      }))
    });
  } catch (error) {
    next(error);
  }
});

export default router;
