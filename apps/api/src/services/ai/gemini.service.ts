import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

function extractJsonArray(text: string): unknown[] {
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start === -1 || end === -1) throw new Error("No JSON array in AI response");
  return JSON.parse(cleaned.slice(start, end + 1)) as unknown[];
}

export async function generateWithGemini(prompt: string): Promise<string> {
  if (!genAI) {
    throw new Error("GEMINI_API_KEY not configured");
  }
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function generateMcqQuestions(
  companyName: string,
  companyType: string,
  techStack: string[],
  focusAreas: string[],
  interviewStyle: string,
  position: string,
  difficulty: string,
  count: number,
  existingTopics: string[] = []
): Promise<unknown[]> {
  const prompt = `You are a senior technical interviewer at ${companyName}, a ${companyType} company in Pakistan.
Generate ${count} UNIQUE MCQ questions for a ${position} candidate at ${difficulty} difficulty.
Tech stack: ${techStack.join(", ")}.
Focus areas: ${focusAreas.join(", ") || "general software engineering"}.
Interview style: ${interviewStyle || "technical"}.

RULES:
- Reflect REAL scenarios faced by ${position}s at Pakistani software houses
- Test PRACTICAL knowledge, not just definitions
- Avoid repeating topics: ${existingTopics.join(", ")}

Return ONLY valid JSON array (no preamble, no markdown):
[{
  "question": "Scenario-based question text...",
  "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
  "correct": "B",
  "explanation": "Detailed explanation...",
  "topic": "specific topic name",
  "difficulty": "${difficulty}",
  "companyRelevance": "Why this is asked at ${companyName}"
}]`;

  const text = await generateWithGemini(prompt);
  return extractJsonArray(text);
}

export async function generateAptitudeQuestions(
  companyName: string,
  companyType: string,
  interviewStyle: string,
  position: string,
  level: string,
  difficulty: string,
  count: number
): Promise<unknown[]> {
  const prompt = `Generate ${count} aptitude questions for a ${position} role at ${companyName}.
Company type: ${companyType} | Interview style: ${interviewStyle}
Mix: logical 30%, quantitative 25%, verbal 20%, abstract 15%, critical 10%
Difficulty: ${difficulty} for ${level} candidates.
Questions should feel like real ${companyName} aptitude tests.

Return ONLY valid JSON array:
[{
  "question": "...",
  "questionType": "logical|quantitative|verbal|abstract|critical",
  "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
  "correct": "A",
  "explanation": "Step-by-step solution...",
  "difficulty": "easy|medium|hard",
  "timeEstimate": 60
}]`;

  const text = await generateWithGemini(prompt);
  return extractJsonArray(text);
}

export async function generateWrittenStageQuestions(
  companyName: string,
  position: string,
  level: string,
  difficulty: string
): Promise<any> {
  const prompt = `You are a principal engineer designing a technical assessment for ${companyName}.
Generate a written stage assessment for a ${position} candidate at ${level} level (${difficulty} difficulty).
The output must consist of 3 coding problems, 5 technical concepts/theory short-answer questions, and 3 behavioral questions.

Return ONLY a valid JSON object matching this structure (no markdown code blocks, no other text):
{
  "codingProblems": [
    {
      "id": "code-1",
      "title": "Problem Title",
      "description": "Problem statement in markdown. Keep it clear, explaining inputs, outputs and examples.",
      "constraints": ["Constraint 1", "Constraint 2"],
      "starterCode": {
        "javascript": "function solve() {\\n  // JS code\\n}",
        "python": "def solve():\\n    # Python code",
        "cpp": "int solve() {\\n    // C++ code\\n}",
        "csharp": "public class Solution {\\n    public void Solve() {}\\n}"
      },
      "testCases": [
        { "input": "input representation as string", "output": "expected output as string", "isHidden": false }
      ]
    }
  ],
  "conceptAnswers": [
    {
      "id": "concept-1",
      "question": "A technical open-ended theory question...",
      "topic": "Topic Name",
      "expectedKeywords": ["keyword1", "keyword2"]
    }
  ],
  "behavioralAnswers": [
    {
      "id": "behavioral-1",
      "question": "A behavioral/scenario-based question...",
      "topic": "Topic Name"
    }
  ]
}`;

  const text = await generateWithGemini(prompt);
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  return JSON.parse(cleaned);
}

export async function generateVideoScriptQuestions(
  companyName: string,
  position: string,
  level: string,
  quizScore: number,
  weakTopics: string[]
): Promise<any[]> {
  const prompt = `You are a senior hiring manager conducting a live video interview at ${companyName}.
Position: ${position} (${level} level)
Candidate Quiz Score: ${quizScore}%
Candidate Weak Areas: ${weakTopics.join(", ") || "none"}

Generate a realistic video interview script with exactly 7 questions:
- Question 1: Easy warm-up / introduction
- Questions 2, 3, 4: Technical probing questions (focusing on the candidate's weak areas: ${weakTopics.join(", ")})
- Questions 5, 6: Behavioral questions (STAR format)
- Question 7: Closing / opening for candidate questions

Return ONLY a valid JSON array matching this structure:
[{
  "questionId": "video-1",
  "questionText": "The question text as the interviewer would say it naturally...",
  "expectedPoints": ["point1", "point2"],
  "followUp": "A potential follow up prompt...",
  "timeLimit": 90
}]`;

  const text = await generateWithGemini(prompt);
  return extractJsonArray(text);
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

