import express from "express";
import Interview from "../models/Interview.js";
import { protect, requireRole } from "../middleware/auth.js";
import { generateQuestions, evaluateAnswer } from "../services/ollamaService.js";

const router = express.Router();

function summarizeInterview(interview) {
  return {
    id: interview._id,
    title: interview.title,
    role: interview.role,
    level: interview.level,
    mode: interview.mode,
    status: interview.status,
    overallScore: interview.overallScore,
    answered: interview.questions.filter((q) => q.score !== null).length,
    total: interview.questions.length,
    createdAt: interview.createdAt,
    updatedAt: interview.updatedAt
  };
}

router.get("/", protect, async (req, res, next) => {
  try {
    const interviews = await Interview.find({ user: req.user._id }).sort({ updatedAt: -1 });
    res.json({ interviews: interviews.map(summarizeInterview) });
  } catch (error) {
    next(error);
  }
});

router.post("/", protect, async (req, res, next) => {
  try {
    const { title, role, level, mode, durationMinutes, jobDescription } = req.body;
    if (!role) return res.status(400).json({ message: "Role is required." });

    const questions = await generateQuestions({
      role,
      level: level || "junior",
      mode: mode || "mixed",
      jobDescription,
      count: mode === "mcq" ? 4 : 6
    });

    const interview = await Interview.create({
      user: req.user._id,
      title: title || `${role} Mock Interview`,
      role,
      level: level || "junior",
      mode: mode || "mixed",
      durationMinutes: durationMinutes || 30,
      jobDescription: jobDescription || "",
      status: "in-progress",
      questions
    });

    res.status(201).json({ interview });
  } catch (error) {
    next(error);
  }
});

router.get("/recruiter/candidates", protect, requireRole("recruiter", "admin"), async (_req, res, next) => {
  try {
    const interviews = await Interview.find({ status: "completed" })
      .populate("user", "name email targetRole")
      .sort({ updatedAt: -1 })
      .limit(100);
    res.json({ interviews });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", protect, async (req, res, next) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ message: "Interview not found." });
    res.json({ interview });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/answer/:questionId", protect, async (req, res, next) => {
  try {
    const { answer, recordingType } = req.body;
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ message: "Interview not found." });

    const question = interview.questions.id(req.params.questionId);
    if (!question) return res.status(404).json({ message: "Question not found." });

    const evaluation = await evaluateAnswer({
      role: interview.role,
      question: question.text,
      answer: answer || "",
      jobDescription: interview.jobDescription
    });

    question.userAnswer = answer || "";
    question.score = evaluation.score;
    question.feedback = evaluation.feedback;
    question.sampleAnswer = evaluation.sampleAnswer;
    question.followUp = evaluation.followUp;
    question.recordingType = recordingType || "text";
    question.answeredAt = new Date();
    interview.status = "in-progress";

    const scored = interview.questions.filter((q) => q.score !== null);
    if (scored.length) {
      interview.overallScore = Math.round(scored.reduce((sum, q) => sum + q.score, 0) / scored.length);
    }
    interview.strengths = [...new Set([...(interview.strengths || []), ...(evaluation.strengths || [])])].slice(0, 5);
    interview.improvements = [...new Set([...(interview.improvements || []), ...(evaluation.improvements || [])])].slice(0, 5);

    await interview.save();
    res.json({ question, interview: summarizeInterview(interview) });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/complete", protect, async (req, res, next) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ message: "Interview not found." });
    const scored = interview.questions.filter((q) => q.score !== null);
    interview.status = "completed";
    interview.overallScore = scored.length
      ? Math.round(scored.reduce((sum, q) => sum + q.score, 0) / scored.length)
      : 0;
    await interview.save();
    res.json({ interview });
  } catch (error) {
    next(error);
  }
});

export default router;
