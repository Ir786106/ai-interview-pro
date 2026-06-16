import { randomUUID } from "crypto";
import { Response, NextFunction } from "express";
import { quizAnswerSchema } from "@hireready/shared-utils";
import { Session } from "../models/Session.model";
import { Company } from "../models/Company.model";
import { AuthRequest } from "../middleware/auth.middleware";
import {
  generateMcqQuestions,
  generateAptitudeQuestions,
  isGeminiConfigured,
} from "../services/ai/gemini.service";
import { fallbackMcqQuestions, fallbackAptitudeQuestions } from "../utils/fallbackQuestions";

function mapQuestions(raw: unknown[], prefix: string): Record<string, unknown>[] {
  return raw.map((q) => {
    const item = q as Record<string, unknown>;
    return { ...item, id: `${prefix}-${randomUUID().slice(0, 8)}` };
  });
}

function getDifficultyForLevel(level: string, companyDifficulty: string): string {
  if (level === "junior") return "easy";
  if (level === "senior") return companyDifficulty.includes("hard") ? "hard" : "medium";
  return "medium";
}

export async function generateQuiz(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { sessionId, difficulty, count = 20 } = req.body;
    const session = await Session.findOne({ _id: sessionId, userId: req.user!._id });
    if (!session) return res.status(404).json({ error: "Session not found" });

    const company = await Company.findById(session.companyId);
    if (!company) return res.status(404).json({ error: "Company not found" });

    const diff = difficulty || getDifficultyForLevel(session.level, company.difficulty);
    const existingTopics =
      session.stages.quiz?.questions?.map((q) => (q as { topic?: string }).topic || "") || [];

    let questions: Record<string, unknown>[];
    if (isGeminiConfigured()) {
      try {
        const raw = await generateMcqQuestions(
          company.name,
          company.type,
          company.techStack,
          company.focusAreas || [],
          company.interviewStyle || "technical",
          session.position,
          diff,
          Math.min(count, 20),
          existingTopics
        );
        questions = mapQuestions(raw, "quiz");
      } catch {
        questions = fallbackMcqQuestions(company, session.position, diff, Math.min(count, 20));
      }
    } else {
      questions = fallbackMcqQuestions(company, session.position, diff, Math.min(count, 20));
    }

    session.stages.quiz = {
      questions,
      answers: session.stages.quiz?.answers || [],
      weakTopics: session.stages.quiz?.weakTopics || [],
      strongTopics: session.stages.quiz?.strongTopics || [],
      adaptivePath: [...(session.stages.quiz?.adaptivePath || []), diff],
    };
    session.currentStage = "quiz";
    await session.save();

    res.json({ questions, source: isGeminiConfigured() ? "gemini" : "fallback" });
  } catch (err) {
    next(err);
  }
}

export async function submitQuizAnswer(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = quizAnswerSchema.parse(req.body);
    const session = await Session.findOne({ _id: data.sessionId, userId: req.user!._id });
    if (!session?.stages.quiz) return res.status(404).json({ error: "Quiz not found" });

    const question = session.stages.quiz.questions.find(
      (q) => (q as { id: string }).id === data.questionId
    ) as { id: string; correct: string; explanation: string; topic?: string } | undefined;
    if (!question) return res.status(404).json({ error: "Question not found" });

    const correct = question.correct === data.answer;
    session.stages.quiz.answers.push({
      questionId: data.questionId,
      answer: data.answer,
      correct,
      timeTakenMs: data.timeTakenMs,
    });

    if (question.topic) {
      if (correct) {
        if (!session.stages.quiz.strongTopics.includes(question.topic)) {
          session.stages.quiz.strongTopics.push(question.topic);
        }
      } else {
        if (!session.stages.quiz.weakTopics.includes(question.topic)) {
          session.stages.quiz.weakTopics.push(question.topic);
        }
      }
    }

    await session.save();
    res.json({ correct, explanation: question.explanation });
  } catch (err) {
    next(err);
  }
}

export async function getQuizResults(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const session = await Session.findOne({ _id: req.params.sessionId, userId: req.user!._id });
    if (!session?.stages.quiz) return res.status(404).json({ error: "Quiz not found" });

    const quiz = session.stages.quiz;
    const total = quiz.questions.length;
    const correct = quiz.answers.filter((a) => a.correct).length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;

    quiz.score = score;
    quiz.completedAt = new Date();
    await session.save();

    res.json({
      score,
      total,
      correct,
      weakTopics: quiz.weakTopics,
      strongTopics: quiz.strongTopics,
      adaptivePath: quiz.adaptivePath,
    });
  } catch (err) {
    next(err);
  }
}

export async function generateAptitude(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = await Session.findOne({ _id: sessionId, userId: req.user!._id });
    if (!session) return res.status(404).json({ error: "Session not found" });

    const company = await Company.findById(session.companyId);
    if (!company) return res.status(404).json({ error: "Company not found" });

    const diff = getDifficultyForLevel(session.level, company.difficulty);
    let questions: Record<string, unknown>[];

    if (isGeminiConfigured()) {
      try {
        const raw = await generateAptitudeQuestions(
          company.name,
          company.type,
          company.interviewStyle || "formal",
          session.position,
          session.level,
          diff,
          15
        );
        questions = mapQuestions(raw, "apt");
      } catch {
        questions = fallbackAptitudeQuestions(company.name, 15);
      }
    } else {
      questions = fallbackAptitudeQuestions(company.name, 15);
    }

    session.stages.aptitude = {
      questions,
      answers: session.stages.aptitude?.answers || [],
    };
    session.currentStage = "aptitude";
    await session.save();

    res.json({ questions, source: isGeminiConfigured() ? "gemini" : "fallback" });
  } catch (err) {
    next(err);
  }
}

export async function submitAptitudeAnswer(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = quizAnswerSchema.parse(req.body);
    const session = await Session.findOne({ _id: data.sessionId, userId: req.user!._id });
    if (!session?.stages.aptitude) return res.status(404).json({ error: "Aptitude test not found" });

    const question = session.stages.aptitude.questions.find(
      (q) => (q as { id: string }).id === data.questionId
    ) as { id: string; correct: string; explanation: string } | undefined;
    if (!question) return res.status(404).json({ error: "Question not found" });

    const correct = question.correct === data.answer;
    session.stages.aptitude.answers.push({
      questionId: data.questionId,
      answer: data.answer,
      correct,
      timeTakenMs: data.timeTakenMs,
    });
    await session.save();
    res.json({ correct, explanation: question.explanation });
  } catch (err) {
    next(err);
  }
}

export async function getAptitudeResults(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const session = await Session.findOne({ _id: req.params.sessionId, userId: req.user!._id });
    if (!session?.stages.aptitude) return res.status(404).json({ error: "Aptitude test not found" });

    const aptitude = session.stages.aptitude;
    const total = aptitude.questions.length;
    const correct = aptitude.answers.filter((a) => a.correct).length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;

    aptitude.score = score;
    aptitude.completedAt = new Date();
    await session.save();

    res.json({ score, total, correct });
  } catch (err) {
    next(err);
  }
}
