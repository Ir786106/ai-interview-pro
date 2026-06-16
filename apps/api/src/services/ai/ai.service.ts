import { generateWithGemini } from "./gemini.service";
import {
  isGroqConfigured,
  evaluateCodeWithGroq,
  evaluateSpeechWithGroq,
  generateMCQWithGroq,
} from "./groq.service";
import {
  isDeepSeekConfigured,
  analyzeAlgorithm,
  codeReview as deepSeekCodeReview,
  generateUnitTests,
  explainCode,
} from "./deepseek.service";

// AI Provider Configuration
const PROVIDERS = {
  GROQ: "groq",
  DEEPSEEK: "deepseek",
  GEMINI: "gemini",
  OPENROUTER: "openrouter",
  HUGGINGFACE: "huggingface",
};

// Task routing configuration - which provider to use for each task
const TASK_PROVIDERS: Record<string, string[]> = {
  // MCQ Generation - Gemini is best for creative, diverse questions
  generate_mcq: [PROVIDERS.GEMINI, PROVIDERS.GROQ, PROVIDERS.OPENROUTER],
  generate_interview: [PROVIDERS.GEMINI, PROVIDERS.GROQ],
  generate_video_script: [PROVIDERS.GEMINI, PROVIDERS.GROQ],
  generate_aptitude: [PROVIDERS.GEMINI, PROVIDERS.GROQ],

  // Code Evaluation - Groq is ultra-fast (50-100ms latency)
  evaluate_code: [PROVIDERS.GROQ, PROVIDERS.DEEPSEEK, PROVIDERS.GEMINI],
  evaluate_speech: [PROVIDERS.GROQ, PROVIDERS.GEMINI],

  // Code Analysis - DeepSeek Coder is specialized for this
  code_review: [PROVIDERS.DEEPSEEK, PROVIDERS.GROQ, PROVIDERS.GEMINI],
  analyze_algorithm: [PROVIDERS.DEEPSEEK, PROVIDERS.GROQ],
  generate_tests: [PROVIDERS.DEEPSEEK, PROVIDERS.GROQ],
  explain_code: [PROVIDERS.DEEPSEEK, PROVIDERS.GEMINI],

  // Sentiment Analysis - HuggingFace models
  analyze_sentiment: [PROVIDERS.HUGGINGFACE],

  // General text generation
  generate_feedback: [PROVIDERS.GEMINI, PROVIDERS.GROQ],
  summarize: [PROVIDERS.GEMINI, PROVIDERS.GROQ],
};

// Helper to extract JSON from AI response
export function extractJsonFromText(text: string): any {
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  const start = cleaned.indexOf("[") !== -1 ? cleaned.indexOf("[") : cleaned.indexOf("{");
  const end = cleaned.indexOf("[") !== -1 ? cleaned.lastIndexOf("]") : cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON found in response");
  return JSON.parse(cleaned.slice(start, end + 1));
}

// REST call helpers for raw prompts
async function callGroqChat(prompt: string, options?: { temperature?: number }): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY not set");

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: options?.temperature ?? 0.1,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error ${response.status}: ${errorText}`);
  }

  const data = (await response.json()) as any;
  return data.choices[0].message.content;
}

async function callDeepSeekChat(prompt: string): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error("DEEPSEEK_API_KEY not set");

  const response = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.DEEPSEEK_MODEL || "deepseek-coder",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API error ${response.status}: ${errorText}`);
  }

  const data = (await response.json()) as any;
  return data.choices[0].message.content;
}

async function callOpenRouterChat(prompt: string): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY not set");

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "meta-llama/llama-3.2-3b-instruct:free",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API error ${response.status}: ${errorText}`);
  }

  const data = (await response.json()) as any;
  return data.choices[0].message.content;
}

async function callHuggingFaceModel(model: string, text: string): Promise<any> {
  const token = process.env.HF_TOKEN;
  if (!token) throw new Error("HF_TOKEN not set");

  const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ inputs: text }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`HuggingFace API error ${response.status}: ${errorText}`);
  }

  return response.json();
}

/**
 * Smart AI Router - selects the appropriate AI model based on task type
 *
 * Routing Strategy:
 * - MCQ/Interview Generation → Gemini (creative, diverse outputs)
 * - Code Evaluation → Groq (ultra-fast 50-100ms)
 * - Code Review/Analysis → DeepSeek (specialized for code)
 * - Sentiment Analysis → HuggingFace (specialized models)
 * - Fallback chain ensures reliability
 */
export async function aiRouter(task: string, payload: any): Promise<any> {
  const preferredProviders = TASK_PROVIDERS[task] || [PROVIDERS.GEMINI, PROVIDERS.GROQ];
  const errors: string[] = [];

  // Try each provider in the preferred order
  for (const provider of preferredProviders) {
    try {
      const result = await executeWithProvider(provider, task, payload);
      if (result !== null) {
        console.log(`[AI Router] Task '${task}' completed using ${provider}`);
        return result;
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      errors.push(`${provider}: ${errorMsg}`);
      console.warn(`[AI Router] ${provider} failed for task '${task}':`, errorMsg);
    }
  }

  // All providers failed
  throw new Error(
    `All AI providers failed for task '${task}'. Errors: ${errors.join(" | ")}`
  );
}

async function executeWithProvider(provider: string, task: string, payload: any): Promise<any> {
  switch (provider) {
    case PROVIDERS.GROQ:
      return executeWithGroq(task, payload);
    case PROVIDERS.DEEPSEEK:
      return executeWithDeepSeek(task, payload);
    case PROVIDERS.GEMINI:
      return executeWithGemini(task, payload);
    case PROVIDERS.OPENROUTER:
      return executeWithOpenRouter(task, payload);
    case PROVIDERS.HUGGINGFACE:
      return executeWithHuggingFace(task, payload);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

async function executeWithGroq(task: string, payload: any): Promise<any> {
  if (!isGroqConfigured()) throw new Error("GROQ_API_KEY not configured");

  switch (task) {
    case "evaluate_code":
      return evaluateCodeWithGroq({
        language: payload.language || "javascript",
        problemTitle: payload.problemTitle || "Code Problem",
        problemDescription: payload.problemDescription || "",
        constraints: payload.constraints || [],
        testCases: payload.testCases || [],
        candidateCode: payload.code || "",
      });

    case "evaluate_speech":
      return evaluateSpeechWithGroq({
        questionText: payload.questionText || "",
        expectedPoints: payload.expectedPoints || [],
        transcript: payload.transcript || "",
        position: payload.position || "Software Engineer",
        companyName: payload.companyName || "Company",
      });

    case "generate_mcq":
      return generateMCQWithGroq({
        companyName: payload.companyName || "Company",
        position: payload.position || "Software Engineer",
        topic: payload.topic || "General",
        difficulty: payload.difficulty || "medium",
        techStack: payload.techStack || [],
        count: payload.count || 5,
      });

    default:
      // Use raw prompt for other tasks
      if (payload.prompt) {
        const res = await callGroqChat(payload.prompt);
        return extractJsonFromText(res);
      }
      throw new Error(`Groq doesn't support task '${task}' with current payload`);
  }
}

async function executeWithDeepSeek(task: string, payload: any): Promise<any> {
  if (!isDeepSeekConfigured()) throw new Error("DEEPSEEK_API_KEY not configured");

  switch (task) {
    case "analyze_algorithm":
      return analyzeAlgorithm({
        code: payload.code || "",
        language: payload.language || "javascript",
        problemDescription: payload.problemDescription || "",
      });

    case "code_review":
      return deepSeekCodeReview({
        code: payload.code || "",
        language: payload.language || "javascript",
        reviewType: payload.reviewType || "all",
        context: payload.context,
      });

    case "generate_tests":
      return generateUnitTests({
        code: payload.code || "",
        language: payload.language || "javascript",
        functionName: payload.functionName || "solve",
        framework: payload.framework,
      });

    case "explain_code":
      return explainCode({
        code: payload.code || "",
        language: payload.language || "javascript",
        targetAudience: payload.targetAudience || "intermediate",
      });

    default:
      if (payload.prompt) {
        const res = await callDeepSeekChat(payload.prompt);
        return extractJsonFromText(res);
      }
      throw new Error(`DeepSeek doesn't support task '${task}' with current payload`);
  }
}

async function executeWithGemini(task: string, payload: any): Promise<any> {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY not configured");

  if (payload.prompt) {
    const res = await generateWithGemini(payload.prompt);
    return extractJsonFromText(res);
  }

  throw new Error(`Gemini requires 'prompt' in payload for task '${task}'`);
}

async function executeWithOpenRouter(task: string, payload: any): Promise<any> {
  if (!process.env.OPENROUTER_API_KEY) throw new Error("OPENROUTER_API_KEY not configured");

  if (payload.prompt) {
    const res = await callOpenRouterChat(payload.prompt);
    return extractJsonFromText(res);
  }

  throw new Error(`OpenRouter requires 'prompt' in payload for task '${task}'`);
}

async function executeWithHuggingFace(task: string, payload: any): Promise<any> {
  if (!process.env.HF_TOKEN) throw new Error("HF_TOKEN not configured");

  if (task === "analyze_sentiment") {
    return callHuggingFaceModel(
      "cardiffnlp/twitter-roberta-base-sentiment",
      payload.text || ""
    );
  }

  throw new Error(`HuggingFace doesn't support task '${task}'`);
}

/**
 * Get available AI providers and their status
 */
export function getAIProviderStatus(): Record<string, { configured: boolean; model?: string }> {
  return {
    groq: {
      configured: isGroqConfigured(),
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    },
    deepseek: {
      configured: isDeepSeekConfigured(),
      model: process.env.DEEPSEEK_MODEL || "deepseek-coder",
    },
    gemini: {
      configured: Boolean(process.env.GEMINI_API_KEY),
      model: "gemini-1.5-flash",
    },
    openrouter: {
      configured: Boolean(process.env.OPENROUTER_API_KEY),
      model: "meta-llama/llama-3.2-3b-instruct:free",
    },
    huggingface: {
      configured: Boolean(process.env.HF_TOKEN),
      model: "cardiffnlp/twitter-roberta-base-sentiment",
    },
  };
}

export default {
  aiRouter,
  getAIProviderStatus,
  extractJsonFromText,
};
