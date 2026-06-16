import { Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { Session } from "../models/Session.model";
import { Company } from "../models/Company.model";
import { User } from "../models/User.model";
import { calculateGrade } from "@hireready/shared-utils";
import { aiRouter } from "../services/ai/ai.service";
import { clusterCandidate, predictScore } from "../services/ml.service";

export async function generateReport(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.params;
    const session = await Session.findOne({ _id: sessionId, userId: req.user!._id });
    if (!session) return res.status(404).json({ error: "Session not found" });

    // If report already exists, return it
    if (session.finalReport) {
      return res.json({ report: session.finalReport, mlPredictions: session.mlPredictions });
    }

    const company = await Company.findById(session.companyId);
    const companyName = company?.name || "Target Company";

    // 1. Gather scores from all completed stages
    const aptitudeScore = session.stages.aptitude?.score ?? 75; // fallback default
    const quizScore = session.stages.quiz?.score ?? 70;
    
    // Coding problems score
    let codingScore = 80;
    if (session.stages.written?.codingProblems && session.stages.written.codingProblems.length > 0) {
      const tot = session.stages.written.codingProblems.reduce((acc: number, curr: any) => acc + (curr.score || 0), 0);
      codingScore = Math.round(tot / session.stages.written.codingProblems.length);
    }

    // Communication verbal score
    let communicationScore = 75;
    if (session.stages.video?.transcripts && session.stages.video.transcripts.length > 0) {
      const tot = session.stages.video.transcripts.reduce((acc: number, curr: any) => acc + (curr.score || 0), 0);
      communicationScore = Math.round(tot / session.stages.video.transcripts.length);
    }

    // Integrity score
    const integrityScore = session.stages.video?.monitoringData?.integrityScore ?? 100;

    // Calculate dimensions
    const dimensionScores = {
      aptitude: aptitudeScore,
      technical: quizScore,
      coding: codingScore,
      communication: communicationScore,
      integrity: integrityScore
    };

    const overallScore = Math.round(
      (aptitudeScore + quizScore + codingScore + communicationScore + integrityScore) / 5
    );

    const grade = calculateGrade(overallScore) as any;

    // 2. Call FastAPI ML Service models
    // A. Skill Clustering (K-Means)
    let clusterResult = { skill_level: "Developing", cluster_id: 1, percentile: 45.0 };
    try {
      clusterResult = await clusterCandidate({
        quiz_score: quizScore,
        coding_score: codingScore,
        written_score: (session.stages.written?.overallScore || 70),
        video_score: communicationScore,
        speed_score: 80
      });
    } catch {}

    // B. Performance Score Prediction (Linear Regression)
    let predictedHireability = 75;
    try {
      predictedHireability = await predictScore({
        quiz_score: quizScore,
        code_passed_tests: codingScore,
        written_quality: (session.stages.written?.overallScore || 70),
        eye_contact_score: session.stages.video?.monitoringData?.avgEyeContactScore || 90,
        speech_clarity_score: session.stages.video?.monitoringData?.avgConfidenceScore || 85,
        filler_word_rate: session.stages.video?.monitoringData?.totalFillerWords || 5,
        response_completeness: communicationScore
      });
    } catch {}

    // 3. AI detailed text evaluation via Gemini
    const prompt = `You are the lead engineering recruiter preparing a candidate assessment report for ${companyName}.
Candidate Overall Score: ${overallScore}% (${grade} grade)
Individual Scores:
- Aptitude: ${aptitudeScore}%
- Technical Quiz: ${quizScore}%
- Coding: ${codingScore}%
- Communication: ${communicationScore}%
- Gaze/Cheat Integrity: ${integrityScore}%

Provide details for a structured report. 
Return ONLY valid JSON (no markdown wrapping, no extra text):
{
  "strengths": ["Strength detail 1 with context", "Strength detail 2"],
  "weaknesses": ["Weakness detail 1 with advice", "Weakness detail 2"],
  "aiSummary": "A summary paragraph reviewing their strengths and compatibility for a ${session.position} at ${companyName}.",
  "improvementPlan": [
    {
      "priority": 1,
      "topic": "Topic Name",
      "action": "Practical action items for candidate...",
      "resources": ["Recommended Resource/Book/Course 1"]
    }
  ],
  "nextSteps": ["Immediate next steps..."],
  "companiesSuggested": ["Systems Limited", "Arbisoft", "10Pearls"]
}`;

    let aiFeedback;
    try {
      aiFeedback = await aiRouter("generate_feedback", { prompt });
    } catch {
      // Robust Fallback AI report content
      aiFeedback = {
        strengths: [
          `Solid fundamental skills demonstrated in ${session.position} specifications.`,
          "Clear verbal communication on behavioral scenarios."
        ],
        weaknesses: [
          "Code efficiency can be improved for edge cases.",
          "Filler word occurrences can be optimized during active speaking."
        ],
        aiSummary: `Candidate shows potential for mid-level engineering positions at ${companyName}. Technical problem solving skills are standard.`,
        improvementPlan: [
          {
            priority: 1,
            topic: "DSA Optimization",
            action: "Focus on time/space analysis for arrays and hash maps.",
            resources: ["LeetCode Mediums", "Cracking the Coding Interview"]
          }
        ],
        nextSteps: [
          "Revise time complexity concepts.",
          "Run mocked interview scenarios to build confidence."
        ],
        companiesSuggested: [companyName, "Systems Limited", "Arbisoft"]
      };
    }

    const finalReport = {
      overallScore,
      grade,
      dimensionScores,
      strengths: aiFeedback.strengths,
      weaknesses: aiFeedback.weaknesses,
      aiSummary: aiFeedback.aiSummary,
      improvementPlan: aiFeedback.improvementPlan,
      predictedHireability: Math.round(predictedHireability),
      comparedToOthers: `Better than ${clusterResult.percentile}% of applicants in our Pakistan database`,
      nextSteps: aiFeedback.nextSteps,
      companiesSuggested: aiFeedback.companiesSuggested
    };

    const mlPredictions = {
      predictedFinalScore: overallScore,
      clusterAssignment: clusterResult.skill_level,
      integrityRisk: integrityScore > 75 ? "low" : integrityScore > 45 ? "medium" : "high"
    } as any;

    session.finalReport = finalReport;
    session.mlPredictions = mlPredictions;
    session.status = "completed";
    session.completedAt = new Date();
    await session.save();

    // Update User profiles stats
    await User.findByIdAndUpdate(session.userId, {
      $inc: { "stats.completedSessions": 1 },
      $set: {
        "stats.avgOverallScore": overallScore,
        "stats.skillLevel": clusterResult.skill_level
      }
    });

    res.json({ report: finalReport, mlPredictions });
  } catch (err) {
    next(err);
  }
}
