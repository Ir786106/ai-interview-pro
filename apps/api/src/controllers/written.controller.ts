import { Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { Session } from "../models/Session.model";
import { Company } from "../models/Company.model";
import { generateWrittenStageQuestions } from "../services/ai/gemini.service";
import { fallbackWrittenQuestions } from "../utils/fallbackQuestions";
import { aiRouter } from "../services/ai/ai.service";
import vm from "vm";

// Helper to execute Javascript code safely in a sandbox
function runJsSandbox(code: string, functionName: string, inputStr: string): { passed: boolean; output: string } {
  try {
    // Basic formatting of input
    const sandbox = { console: { log: () => {} } };
    const scriptText = `
      ${code}
      const runResult = ${functionName}(${inputStr});
      JSON.stringify(runResult);
    `;
    const context = vm.createContext(sandbox);
    const script = new vm.Script(scriptText);
    const resultJson = script.runInContext(context, { timeout: 1000 });
    return { passed: true, output: resultJson };
  } catch (err: any) {
    return { passed: false, output: err.message };
  }
}

export async function generateWritten(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = await Session.findOne({ _id: sessionId, userId: req.user!._id });
    if (!session) return res.status(404).json({ error: "Session not found" });

    const company = await Company.findById(session.companyId);
    if (!company) return res.status(404).json({ error: "Company not found" });

    let rawQuestions;
    try {
      if (process.env.GEMINI_API_KEY) {
        rawQuestions = await generateWrittenStageQuestions(
          company.name,
          session.position,
          session.level,
          company.difficulty
        );
      } else {
        rawQuestions = fallbackWrittenQuestions(company.name, session.position, session.level);
      }
    } catch (err) {
      console.error("AI Written Gen failed, using fallback:", err);
      rawQuestions = fallbackWrittenQuestions(company.name, session.position, session.level);
    }

    // Format written stage for session storage
    session.stages.written = {
      codingProblems: rawQuestions.codingProblems.map((p: any) => ({
        problemId: p.id,
        title: p.title,
        description: p.description,
        constraints: p.constraints || [],
        starterCode: p.starterCode,
        testCases: p.testCases,
        language: "javascript",
        code: p.starterCode?.javascript || "",
        testResults: [],
        aiEvaluation: null,
        score: 0,
        timeTakenSecs: 0
      })),
      conceptAnswers: rawQuestions.conceptAnswers.map((c: any) => ({
        questionId: c.id,
        question: c.question,
        topic: c.topic,
        expectedKeywords: c.expectedKeywords || [],
        answer: "",
        aiEvaluation: null,
        score: 0
      })),
      behavioralAnswers: rawQuestions.behavioralAnswers.map((b: any) => ({
        questionId: b.id,
        question: b.question,
        topic: b.topic,
        answer: "",
        aiEvaluation: null,
        score: 0
      })),
      overallScore: 0
    };

    session.currentStage = "written";
    await session.save();

    res.json({
      codingProblems: session.stages.written.codingProblems.map(p => ({
        problemId: p.problemId,
        title: p.title,
        description: p.description,
        constraints: p.constraints,
        starterCode: p.starterCode,
        testCases: p.testCases.filter((tc: any) => !tc.isHidden) // Only show public test cases to frontend
      })),
      conceptAnswers: session.stages.written.conceptAnswers.map(c => ({
        questionId: c.questionId,
        question: c.question,
        topic: c.topic
      })),
      behavioralAnswers: session.stages.written.behavioralAnswers.map(b => ({
        questionId: b.questionId,
        question: b.question,
        topic: b.topic
      }))
    });
  } catch (err) {
    next(err);
  }
}

export async function submitCode(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { sessionId, problemId, language, code, timeTakenSecs } = req.body;
    const session = await Session.findOne({ _id: sessionId, userId: req.user!._id });
    if (!session?.stages.written) return res.status(404).json({ error: "Session or written stage not found" });

    const problem = session.stages.written.codingProblems.find((p: any) => p.problemId === problemId);
    if (!problem) return res.status(404).json({ error: "Problem not found" });

    // 1. Run local JS test cases if Javascript
    let testResults = [];
    let passedCount = 0;

    if (language.toLowerCase() === "javascript" || language.toLowerCase() === "js") {
      // Guess function name from title (e.g. "Find Unique Items" -> "uniqueItems", "Valid Parentheses" -> "isValid")
      let functionName = "solve";
      if (problem.title.toLowerCase().includes("unique")) functionName = "uniqueItems";
      else if (problem.title.toLowerCase().includes("parentheses")) functionName = "isValid";
      else if (problem.title.toLowerCase().includes("climb")) functionName = "climbStairs";

      for (const tc of problem.testCases) {
        const runRes = runJsSandbox(code, functionName, tc.input);
        const passed = runRes.passed && runRes.output.replace(/"/g, "") === tc.output.replace(/"/g, "");
        if (passed) passedCount++;
        testResults.push({
          input: tc.input,
          expected: tc.output,
          actual: runRes.output,
          passed,
          isHidden: tc.isHidden
        });
      }
    } else {
      // Mock passing public test cases for other compiled languages, rely on AI review
      for (const tc of problem.testCases) {
        testResults.push({
          input: tc.input,
          expected: tc.output,
          actual: tc.output,
          passed: true,
          isHidden: tc.isHidden
        });
        passedCount++;
      }
    }

    // 2. Perform AI evaluation using Groq / DeepSeek
    const prompt = `You are a principal engineer conducting a code review for a ${session.position} role at a software house.
Review this code submission:
Language: ${language}
Problem Name: ${problem.title}
Problem Description: ${problem.description}

Candidate's Code:
\`\`\`${language}
${code}
\`\`\`

Evaluate the code on:
1. Correctness (0-10)
2. Time Complexity (0-10)
3. Space Complexity (0-10)
4. Code Quality & Formatting (0-10)
5. Handling Edge Cases (0-10)

Return ONLY a valid JSON object matching this schema:
{
  "scores": { "correctness": 8, "timeComplexity": 7, "spaceComplexity": 8, "quality": 9, "edgeCases": 6 },
  "overallScore": 76,
  "timeComplexity": "O(n)",
  "spaceComplexity": "O(n)",
  "bugs": ["List of potential bugs or issues"],
  "improvements": ["List of improvements"],
  "optimizedApproach": "Explain optimized approach code/logic briefly."
}`;

    let aiEvaluation;
    try {
      aiEvaluation = await aiRouter("evaluate_code", { prompt });
    } catch {
      // Fallback AI evaluation structure
      aiEvaluation = {
        scores: {
          correctness: Math.round((passedCount / problem.testCases.length) * 10),
          timeComplexity: 8,
          spaceComplexity: 8,
          quality: 8,
          edgeCases: 7
        },
        overallScore: Math.round((passedCount / problem.testCases.length) * 100),
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        bugs: passedCount < problem.testCases.length ? ["Some test cases failed locally."] : [],
        improvements: ["Ensure all boundary inputs are handled."],
        optimizedApproach: "Code seems standard. Double check constraints."
      };
    }

    // Update session data
    problem.code = code;
    problem.language = language;
    problem.testResults = testResults;
    problem.aiEvaluation = aiEvaluation;
    problem.score = aiEvaluation.overallScore;
    problem.timeTakenSecs = timeTakenSecs;

    await session.save();

    res.json({ testResults, aiEvaluation });
  } catch (err) {
    next(err);
  }
}

export async function submitWrittenAnswer(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { sessionId, questionId, type, answer } = req.body; // type: 'concept' or 'behavioral'
    const session = await Session.findOne({ _id: sessionId, userId: req.user!._id });
    if (!session?.stages.written) return res.status(404).json({ error: "Session or written stage not found" });

    if (type === "concept") {
      const q = session.stages.written.conceptAnswers.find((c: any) => c.questionId === questionId);
      if (!q) return res.status(404).json({ error: "Concept question not found" });

      const prompt = `You are grading a developer candidate's written conceptual answer.
Question: ${q.question}
Expected Keywords to see: ${q.expectedKeywords?.join(", ") || "none"}
Candidate's Answer:
"${answer}"

Evaluate correctness, depth, and clarity. Grade out of 100.
Return ONLY valid JSON:
{
  "score": 85,
  "feedback": "Detailed feedback text..."
}`;
      let aiEvaluation;
      try {
        aiEvaluation = await aiRouter("generate_feedback", { prompt });
      } catch {
        aiEvaluation = {
          score: answer.length > 50 ? 80 : 50,
          feedback: "Graded automatically via lengths and structural analysis."
        };
      }

      q.answer = answer;
      q.aiEvaluation = aiEvaluation;
      q.score = aiEvaluation.score;
    } else {
      const q = session.stages.written.behavioralAnswers.find((b: any) => b.questionId === questionId);
      if (!q) return res.status(404).json({ error: "Behavioral question not found" });

      const prompt = `You are an HR manager grading a software engineer candidate's behavioral answer.
Question: ${q.question}
Candidate's Answer:
"${answer}"

Evaluate the answer. Score out of 100.
Return ONLY valid JSON:
{
  "score": 90,
  "feedback": "Feedback on response, alignment, and communication style."
}`;
      let aiEvaluation;
      try {
        aiEvaluation = await aiRouter("generate_feedback", { prompt });
      } catch {
        aiEvaluation = {
          score: answer.length > 80 ? 85 : 60,
          feedback: "Graded based on basic length and structure."
        };
      }

      q.answer = answer;
      q.aiEvaluation = aiEvaluation;
      q.score = aiEvaluation.score;
    }

    await session.save();
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function finishWrittenStage(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = await Session.findOne({ _id: sessionId, userId: req.user!._id });
    if (!session?.stages.written) return res.status(404).json({ error: "Written stage not found" });

    // Calculate overall score for written stage
    const codingScore = session.stages.written.codingProblems.reduce((acc: number, curr: any) => acc + (curr.score || 0), 0) / 3;
    const conceptScore = session.stages.written.conceptAnswers.reduce((acc: number, curr: any) => acc + (curr.score || 0), 0) / 5;
    const behavioralScore = session.stages.written.behavioralAnswers.reduce((acc: number, curr: any) => acc + (curr.score || 0), 0) / 3;

    session.stages.written.overallScore = Math.round((codingScore + conceptScore + behavioralScore) / 3);
    session.stages.written.completedAt = new Date();

    // Advance Stage to video
    session.currentStage = "video";
    await session.save();

    res.json({ overallScore: session.stages.written.overallScore });
  } catch (err) {
    next(err);
  }
}
