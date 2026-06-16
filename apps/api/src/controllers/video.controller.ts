import { Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { Session } from "../models/Session.model";
import { Company } from "../models/Company.model";
import { generateVideoScriptQuestions } from "../services/ai/gemini.service";
import { fallbackVideoScript } from "../utils/fallbackQuestions";
import { aiRouter } from "../services/ai/ai.service";
import { detectAnomaly, classifyAnswer } from "../services/ml.service";

export async function generateScript(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = await Session.findOne({ _id: sessionId, userId: req.user!._id });
    if (!session) return res.status(404).json({ error: "Session not found" });

    const company = await Company.findById(session.companyId);
    if (!company) return res.status(404).json({ error: "Company not found" });

    // Collect previous stage info to probe weak areas
    const quizScore = session.stages.quiz?.score || 70;
    const weakTopics = session.stages.quiz?.weakTopics || [];

    let script: any[];
    try {
      if (process.env.GEMINI_API_KEY) {
        script = await generateVideoScriptQuestions(
          company.name,
          session.position,
          session.level,
          quizScore,
          weakTopics
        );
      } else {
        script = fallbackVideoScript(company.name, session.position, quizScore);
      }
    } catch (err) {
      console.error("AI Video Script Gen failed, using fallback:", err);
      script = fallbackVideoScript(company.name, session.position, quizScore);
    }

    session.stages.video = {
      questionsAsked: script,
      transcripts: [],
      monitoringData: {
        avgEyeContactScore: 100,
        avgConfidenceScore: 100,
        avgEngagementScore: 100,
        totalFillerWords: 0,
        avgWordsPerMinute: 120,
        integrityScore: 100,
        flags: [],
        expressionTimeline: []
      },
      overallScore: 0,
      completedAt: undefined
    };

    session.currentStage = "video";
    await session.save();

    res.json({ script });
  } catch (err) {
    next(err);
  }
}

export async function submitSpeechResponse(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { sessionId, questionId, transcript, durationSecs } = req.body;
    const session = await Session.findOne({ _id: sessionId, userId: req.user!._id });
    if (!session?.stages.video) return res.status(404).json({ error: "Session or video stage not found" });

    const question = session.stages.video.questionsAsked.find((q: any) => q.questionId === questionId) as any;
    if (!question) return res.status(404).json({ error: "Question not found in script" });

    // Calculate speaking metrics
    const wordCount = transcript.split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(0.1, durationSecs / 60);
    const wordsPerMinute = Math.round(wordCount / minutes);

    // Count filler words
    const fillerWords = ["um", "uh", "like", "you know", "basically", "actually"];
    let fillerCount = 0;
    const lowerText = transcript.toLowerCase();
    fillerWords.forEach(w => {
      const regex = new RegExp(`\\b${w}\\b`, "g");
      const matches = lowerText.match(regex);
      if (matches) fillerCount += matches.length;
    });

    // 1. Classify Answer Quality using local KIs or ML microservice
    let qualityScore = 70;
    try {
      const mlClassification = await classifyAnswer({
        word_count: wordCount,
        keyword_coverage: 0.5, // placeholder
        sentence_complexity: 3.0,
        technical_terms_count: Math.min(5, wordCount / 10),
        structure_score: 7.0
      });
      qualityScore = mlClassification.quality_score;
    } catch {}

    // 2. Multi-dimensional AI Evaluation
    const prompt = `You are an expert technical interviewer evaluating a candidate's spoken response.
Question Asked: "${question.questionText}"
Candidate Spoken Answer: "${transcript}"
Expected points: ${question.expectedPoints?.join(", ") || "none"}

Grade the candidate's answer on completeness, clarity and relevance. Score out of 100.
Return ONLY valid JSON:
{
  "score": 85,
  "feedback": "Explain strengths and weak areas of the verbal response.",
  "coveredPoints": ["list", "of", "points", "they", "covered"],
  "missedPoints": ["list", "of", "key", "points", "they", "missed"]
}`;

    let aiEvaluation;
    try {
      aiEvaluation = await aiRouter("evaluate_speech", { prompt });
    } catch {
      aiEvaluation = {
        score: qualityScore,
        feedback: "Verbal response processed and analyzed.",
        coveredPoints: question.expectedPoints?.slice(0, 2) || [],
        missedPoints: question.expectedPoints?.slice(2) || []
      };
    }

    // Update transcripts list
    session.stages.video.transcripts.push({
      questionId,
      transcript,
      durationSecs,
      aiEvaluation,
      score: aiEvaluation.score
    });

    // Accumulate running filler word counts
    session.stages.video.monitoringData.totalFillerWords += fillerCount;

    await session.save();
    res.json({ aiEvaluation, wordsPerMinute, fillerCount });
  } catch (err) {
    next(err);
  }
}

export async function submitMonitoringEvent(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const {
      sessionId,
      tabSwitchCount,
      focusLossDurationSec,
      keyboardShortcutCount,
      copyPasteCount,
      eyeContactRatio,
      multipleFacesDetected,
      responseSimilarityScore,
      confidenceScore,
      engagementScore
    } = req.body;

    const session = await Session.findOne({ _id: sessionId, userId: req.user!._id });
    if (!session?.stages.video) return res.status(404).json({ error: "Session or video stage not found" });

    // 1. Call SVM Cheat Detector model
    const anomalyResult = await detectAnomaly({
      tab_switch_count: tabSwitchCount || 0,
      focus_loss_duration_sec: focusLossDurationSec || 0,
      keyboard_shortcut_count: keyboardShortcutCount || 0,
      copy_paste_count: copyPasteCount || 0,
      eye_contact_ratio: eyeContactRatio ?? 1.0,
      multiple_faces_detected: multipleFacesDetected || 0,
      response_similarity_score: responseSimilarityScore || 0.0
    });

    // 2. Update monitoring data
    const mData = session.stages.video.monitoringData;
    mData.integrityScore = anomalyResult.integrity_score;
    mData.avgEyeContactScore = Math.round((mData.avgEyeContactScore + (eyeContactRatio * 100)) / 2);
    mData.avgConfidenceScore = Math.round((mData.avgConfidenceScore + (confidenceScore || 100)) / 2);
    mData.avgEngagementScore = Math.round((mData.avgEngagementScore + (engagementScore || 100)) / 2);

    if (anomalyResult.flagged && !mData.flags.includes("Suspicious anomalies flagged by SVM")) {
      mData.flags.push("Suspicious anomalies flagged by SVM");
    }

    session.stages.video.monitoringData = mData;
    await session.save();

    res.json({ integrityScore: mData.integrityScore, flagged: anomalyResult.flagged });
  } catch (err) {
    next(err);
  }
}

export async function finishVideoStage(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = await Session.findOne({ _id: sessionId, userId: req.user!._id });
    if (!session?.stages.video) return res.status(404).json({ error: "Video stage not found" });

    // Calculate overall score for video stage
    const totalScore = session.stages.video.transcripts.reduce((acc: number, curr: any) => acc + (curr.score || 0), 0);
    const count = session.stages.video.transcripts.length || 1;
    
    // Final video score is average speech score weighted with integrity score
    const avgSpeech = totalScore / count;
    const integrity = session.stages.video.monitoringData.integrityScore || 100;
    
    session.stages.video.overallScore = Math.round((avgSpeech * 0.8) + (integrity * 0.2));
    session.stages.video.completedAt = new Date();

    // Advance Stage to completed (or HR if we want, let's complete it directly to show the report!)
    session.currentStage = "completed";
    session.status = "completed";
    session.completedAt = new Date();
    await session.save();

    res.json({ overallScore: session.stages.video.overallScore });
  } catch (err) {
    next(err);
  }
}
