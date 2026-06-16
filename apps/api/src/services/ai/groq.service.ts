import { GoogleGenerativeAI } from "@google/generative-ai";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

interface GroqMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface GroqResponse {
  choices: Array<{
    message: { content: string };
    finish_reason: string;
  }>;
}

export function isGroqConfigured(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}

async function callGroqAPI(
  messages: GroqMessage[],
  options: { temperature?: number; maxTokens?: number; responseFormat?: "json_object" | "text" } = {}
): Promise<string> {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY not configured");
  }

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      temperature: options.temperature ?? 0.1,
      max_tokens: options.maxTokens ?? 2048,
      response_format: options.responseFormat ? { type: options.responseFormat } : undefined,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error ${response.status}: ${errorText}`);
  }

  const data = (await response.json()) as GroqResponse;
  return data.choices[0]?.message?.content || "";
}

export async function evaluateCodeWithGroq(params: {
  language: string;
  problemTitle: string;
  problemDescription: string;
  constraints?: string[];
  testCases?: Array<{ input: string; output: string }>;
  candidateCode: string;
  expectedOutput?: string;
}): Promise<{
  scores: { correctness: number; timeComplexity: number; spaceComplexity: number; quality: number; edgeCases: number };
  overallScore: number;
  timeComplexity: string;
  spaceComplexity: string;
  bugs: string[];
  improvements: string[];
  optimizedApproach: string;
}> {
  const systemPrompt = `You are a senior principal engineer conducting a rigorous code review for a software engineering role at a top Pakistani tech company.
Evaluate the candidate's code submission across multiple dimensions. Be strict but fair.
Always respond with valid JSON only.`;

  const userPrompt = `## Code Evaluation Task

**Language:** ${params.language}
**Problem:** ${params.problemTitle}
**Description:** ${params.problemDescription}
${params.constraints?.length ? `**Constraints:**\n${params.constraints.map((c) => `- ${c}`).join("\n")}` : ""}
${params.testCases?.length ? `**Test Cases:**\n${params.testCases.map((tc) => `- Input: ${tc.input} → Output: ${tc.output}`).join("\n")}` : ""}

**Candidate's Code:**
\`\`\`${params.language}
${params.candidateCode}
\`\`\`

Evaluate this submission on a scale of 0-10 for each dimension:
1. **Correctness** - Does the algorithm solve the problem correctly?
2. **Time Complexity** - Is the time complexity optimal for the problem?
3. **Space Complexity** - Is memory usage efficient?
4. **Code Quality** - Readability, naming conventions, modularity
5. **Edge Cases** - Handling of boundary conditions and invalid inputs

Return ONLY valid JSON:
{
  "scores": { "correctness": 8, "timeComplexity": 7, "spaceComplexity": 8, "quality": 9, "edgeCases": 6 },
  "overallScore": 76,
  "timeComplexity": "O(n log n)",
  "spaceComplexity": "O(n)",
  "bugs": ["Specific bug 1", "Potential issue 2"],
  "improvements": ["Refactor suggestion 1", "Optimization 2"],
  "optimizedApproach": "Brief description of optimal solution approach"
}`;

  const response = await callGroqAPI(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    { responseFormat: "json_object" }
  );

  return extractJsonFromResponse(response);
}

export async function evaluateSpeechWithGroq(params: {
  questionText: string;
  expectedPoints: string[];
  transcript: string;
  position: string;
  companyName: string;
}): Promise<{
  score: number;
  feedback: string;
  coveredPoints: string[];
  missedPoints: string[];
  fillerWordCount: number;
  clarityScore: number;
  relevanceScore: number;
}> {
  const systemPrompt = `You are an expert technical interviewer evaluating a candidate's spoken response.
Assess verbal communication skills, technical accuracy, and completeness.
Always respond with valid JSON only.`;

  const userPrompt = `## Speech Evaluation Task

**Position:** ${params.position} at ${params.companyName}
**Question Asked:** ${params.questionText}
**Expected Points to Cover:** ${params.expectedPoints.join(", ") || "General technical knowledge"}

**Candidate's Verbatim Response (transcript):**
"""
${params.transcript}
"""

Evaluate this response:
1. **Completeness** - Did they address the core question?
2. **Technical Accuracy** - Is the information correct?
3. **Clarity** - Is the explanation easy to follow?
4. **Structure** - Is there logical flow (intro, body, conclusion)?
5. **Relevance** - Did they stay on topic?

Return ONLY valid JSON:
{
  "score": 85,
  "feedback": "2-3 sentences of constructive feedback",
  "coveredPoints": ["point1", "point2"],
  "missedPoints": ["important point they missed"],
  "fillerWordCount": 5,
  "clarityScore": 8,
  "relevanceScore": 9
}`;

  const response = await callGroqAPI(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    { responseFormat: "json_object" }
  );

  return extractJsonFromResponse(response);
}

export async function generateMCQWithGroq(params: {
  companyName: string;
  position: string;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  techStack?: string[];
  count?: number;
}): Promise<Array<{
  question: string;
  options: Record<string, string>;
  correct: string;
  explanation: string;
  topic: string;
  difficulty: string;
}>> {
  const systemPrompt = `You are a senior technical interviewer at ${params.companyName}, a Pakistani tech company.
Generate unique, practical MCQ questions that test real-world knowledge.
Always respond with valid JSON array only.`;

  const userPrompt = `Generate ${params.count || 5} MCQ questions for a ${params.position} role.

**Topic:** ${params.topic}
**Difficulty:** ${params.difficulty}
${params.techStack?.length ? `**Tech Stack Focus:** ${params.techStack.join(", ")}` : ""}

Questions should:
- Test practical implementation knowledge
- Include realistic scenarios faced at Pakistani software houses
- Have unambiguous correct answers

Return ONLY valid JSON array:
[{
  "question": "Scenario-based question text...",
  "options": { "A": "Option A", "B": "Option B", "C": "Option C", "D": "Option D" },
  "correct": "B",
  "explanation": "Detailed explanation of why B is correct...",
  "topic": "specific topic name",
  "difficulty": "${params.difficulty}"
}]`;

  const response = await callGroqAPI(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    { temperature: 0.3 }
  );

  return extractJsonArrayFromResponse(response);
}

function extractJsonFromResponse(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error("Failed to parse JSON from Groq response");
  }
}

function extractJsonArrayFromResponse(text: string): any[] {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\[[\s\S]*\]/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error("Failed to parse JSON array from Groq response");
  }
}

export default {
  isGroqConfigured,
  evaluateCodeWithGroq,
  evaluateSpeechWithGroq,
  generateMCQWithGroq,
};
