import { generateWithGemini } from "./gemini.service";

// Helper to extract JSON from AI response
export function extractJsonFromText(text: string): any {
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  const start = cleaned.indexOf("[") !== -1 ? cleaned.indexOf("[") : cleaned.indexOf("{");
  const end = cleaned.indexOf("[") !== -1 ? cleaned.lastIndexOf("]") : cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON found in response");
  return JSON.parse(cleaned.slice(start, end + 1));
}

// REST call helpers
async function callGroqChat(prompt: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY not set");

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1,
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API returned error: ${response.status} - ${errorText}`);
  }

  const data = await response.json() as any;
  return data.choices[0].message.content;
}

async function callDeepSeekChat(prompt: string): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error("DEEPSEEK_API_KEY not set");

  const response = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "deepseek-coder",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API returned error: ${response.status} - ${errorText}`);
  }

  const data = await response.json() as any;
  return data.choices[0].message.content;
}

async function callOpenRouterChat(prompt: string): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY not set");

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "meta-llama/llama-3.2-3b-instruct:free",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API returned error: ${response.status} - ${errorText}`);
  }

  const data = await response.json() as any;
  return data.choices[0].message.content;
}

async function callHuggingFaceModel(model: string, text: string): Promise<any> {
  const token = process.env.HF_TOKEN;
  if (!token) throw new Error("HF_TOKEN not set");

  const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ inputs: text })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Hugging Face API returned error: ${response.status} - ${errorText}`);
  }

  return response.json();
}

/**
 * Smart AI Router - selects the appropriate AI endpoint based on the task type
 */
export async function aiRouter(task: string, payload: any): Promise<any> {
  const prompt = payload.prompt;

  try {
    switch (task) {
      case "evaluate_code":
        // Groq is ultra-fast for code evaluation
        if (process.env.GROQ_API_KEY) {
          const res = await callGroqChat(prompt);
          return extractJsonFromText(res);
        } else if (process.env.DEEPSEEK_API_KEY) {
          const res = await callDeepSeekChat(prompt);
          return extractJsonFromText(res);
        }
        break;

      case "code_review":
        if (process.env.DEEPSEEK_API_KEY) {
          const res = await callDeepSeekChat(prompt);
          return extractJsonFromText(res);
        } else if (process.env.GROQ_API_KEY) {
          const res = await callGroqChat(prompt);
          return extractJsonFromText(res);
        }
        break;

      case "analyze_sentiment":
        if (process.env.HF_TOKEN) {
          const res = await callHuggingFaceModel("cardiffnlp/twitter-roberta-base-sentiment", payload.text);
          return res;
        }
        break;
    }

    // Default fallback to Gemini
    if (process.env.GEMINI_API_KEY) {
      const res = await generateWithGemini(prompt);
      return extractJsonFromText(res);
    }

    // Secondary fallback to OpenRouter free models
    if (process.env.OPENROUTER_API_KEY) {
      const res = await callOpenRouterChat(prompt);
      return extractJsonFromText(res);
    }
  } catch (err) {
    console.error(`AI router failed for task ${task}, trying fallback:`, err);
    // Ultimate fallback to Gemini if config is there
    if (process.env.GEMINI_API_KEY && task !== "analyze_sentiment") {
      try {
        const res = await generateWithGemini(prompt);
        return extractJsonFromText(res);
      } catch (geminiErr) {
        console.error("Ultimate Gemini fallback failed:", geminiErr);
      }
    }
  }

  throw new Error(`Unable to execute AI task ${task} due to missing keys or API failures.`);
}
