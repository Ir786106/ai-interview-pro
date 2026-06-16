import { fallbackQuestions } from "../data/questionBank.js";

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "smollm2";

function extractJson(text) {
  if (!text || typeof text !== "string") return null;
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) return null;
  try {
    return JSON.parse(text.slice(first, last + 1));
  } catch {
    return null;
  }
}

async function callOllama(prompt) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  try {
    const res = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: OLLAMA_MODEL, prompt, stream: false }),
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`Ollama returned ${res.status}`);
    const data = await res.json();
    return data.response || "";
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateQuestions({ role, level, mode, jobDescription, count = 6 }) {
  const prompt = `You are an expert AI interview coach. Generate ${count} interview questions for this role.
Role: ${role}
Level: ${level}
Mode: ${mode}
Job description: ${jobDescription || "Not provided"}
Return ONLY valid JSON like:
{"questions":[{"text":"...","type":"behavioral|technical|system-design|video|audio","competency":"...","rubric":"..."}]}
Questions should include realistic follow-up potential, STAR method behavioral questions, role-specific technical depth, and practical job readiness.`;

  try {
    const response = await callOllama(prompt);
    const parsed = extractJson(response);
    if (parsed?.questions?.length) return parsed.questions.slice(0, count);
  } catch (error) {
    console.warn("Ollama question generation fallback:", error.message);
  }

  return fallbackQuestions.map((q, index) => ({
    ...q,
    text: index === 1 ? `${q.text} Target role: ${role}.` : q.text
  })).slice(0, count);
}

export async function evaluateAnswer({ role, question, answer, jobDescription }) {
  const prompt = `You are a strict but helpful interview evaluator.
Role: ${role}
Question: ${question}
Candidate answer: ${answer || "No answer"}
Job description: ${jobDescription || "Not provided"}
Score from 0 to 100 using clarity, structure, role relevance, evidence/metrics, confidence, and STAR method where appropriate.
Return ONLY valid JSON:
{"score":75,"feedback":"2-3 practical sentences","sampleAnswer":"stronger sample answer","followUp":"one realistic follow-up question","strengths":["..."],"improvements":["..."]}`;

  try {
    const response = await callOllama(prompt);
    const parsed = extractJson(response);
    if (parsed && typeof parsed.score === "number") {
      return {
        score: Math.max(0, Math.min(100, Math.round(parsed.score))),
        feedback: parsed.feedback || "Good attempt. Add more structure and measurable examples.",
        sampleAnswer: parsed.sampleAnswer || "Use STAR: situation, task, action and result with a measurable outcome.",
        followUp: parsed.followUp || "What would you do differently next time?",
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        improvements: Array.isArray(parsed.improvements) ? parsed.improvements : []
      };
    }
  } catch (error) {
    console.warn("Ollama evaluation fallback:", error.message);
  }

  return fallbackEvaluation(answer, role);
}

function fallbackEvaluation(answer = "", role = "this role") {
  const words = answer.trim().split(/\s+/).filter(Boolean);
  const lower = answer.toLowerCase();
  let score = 35;
  if (words.length > 40) score += 15;
  if (words.length > 90) score += 10;
  if (/situation|task|action|result|star/.test(lower)) score += 10;
  if (/\d|percent|%|increase|reduce|improve|metric/.test(lower)) score += 10;
  if (/learn|feedback|collaborat|stakeholder|team|user|customer/.test(lower)) score += 10;
  if (words.length < 15) score -= 15;
  score = Math.max(10, Math.min(88, score));

  return {
    score,
    feedback: `Your answer is ${words.length < 40 ? "too short" : "clear enough"}. Improve it by using STAR structure, adding one measurable result, and linking the example directly to ${role}.`,
    sampleAnswer: "A stronger answer should briefly set the context, explain your responsibility, describe the exact action you took, and end with a measurable result or learning.",
    followUp: "Can you give a specific metric or outcome that proves your action worked?",
    strengths: words.length > 40 ? ["You gave enough context to evaluate."] : ["You attempted the question directly."],
    improvements: ["Use STAR structure.", "Add numbers or evidence.", "Connect the answer to the target role."]
  };
}
