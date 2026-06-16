const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || "deepseek-coder";

interface DeepSeekMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface DeepSeekResponse {
  choices: Array<{
    message: { content: string };
    finish_reason: string;
  }>;
}

export function isDeepSeekConfigured(): boolean {
  return Boolean(process.env.DEEPSEEK_API_KEY);
}

async function callDeepSeekAPI(
  messages: DeepSeekMessage[],
  options: { temperature?: number; maxTokens?: number } = {}
): Promise<string> {
  if (!process.env.DEEPSEEK_API_KEY) {
    throw new Error("DEEPSEEK_API_KEY not configured");
  }

  const response = await fetch(DEEPSEEK_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: DEEPSEEK_MODEL,
      messages,
      temperature: options.temperature ?? 0.1,
      max_tokens: options.maxTokens ?? 4096,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API error ${response.status}: ${errorText}`);
  }

  const data = (await response.json()) as DeepSeekResponse;
  return data.choices[0]?.message?.content || "";
}

export async function analyzeAlgorithm(params: {
  code: string;
  language: string;
  problemDescription: string;
}): Promise<{
  algorithmType: string;
  timeComplexity: string;
  spaceComplexity: string;
  isOptimal: boolean;
  alternatives: string[];
  optimizationTips: string[];
  correctnessAnalysis: string;
}> {
  const systemPrompt = `You are a world-class algorithm analyst specializing in competitive programming and system design.
Analyze code for time and space complexity, identify the algorithm pattern, and suggest optimizations.
Always respond with valid JSON only.`;

  const userPrompt = `## Algorithm Analysis Task

**Language:** ${params.language}
**Problem:** ${params.problemDescription}

**Code:**
\`\`\`${params.language}
${params.code}
\`\`\`

Analyze this algorithm:
1. Identify the algorithm pattern/approach used
2. Calculate precise time complexity with reasoning
3. Calculate space complexity with reasoning
4. Determine if the solution is optimal for the problem constraints
5. Suggest alternative approaches if applicable
6. Provide specific optimization suggestions

Return ONLY valid JSON:
{
  "algorithmType": "Dynamic Programming / Greedy / Divide & Conquer / etc",
  "timeComplexity": "O(n log n) with detailed reasoning",
  "spaceComplexity": "O(n) with detailed reasoning",
  "isOptimal": true,
  "alternatives": ["Alternative approach 1", "Alternative approach 2"],
  "optimizationTips": ["Specific tip 1", "Specific tip 2"],
  "correctnessAnalysis": "Detailed analysis of edge cases and correctness"
}`;

  const response = await callDeepSeekAPI([
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ]);

  return extractJsonFromResponse(response);
}

export async function codeReview(params: {
  code: string;
  language: string;
  reviewType: "security" | "performance" | "maintainability" | "all";
  context?: string;
}): Promise<{
  overallScore: number;
  securityScore: number;
  performanceScore: number;
  maintainabilityScore: number;
  issues: Array<{
    type: "critical" | "warning" | "info";
    line?: number;
    message: string;
    suggestion: string;
  }>;
  refactoringSuggestions: Array<{
    title: string;
    description: string;
    priority: "high" | "medium" | "low";
    code?: string;
  }>;
  bestPractices: string[];
}> {
  const systemPrompt = `You are a senior software architect conducting thorough code reviews.
Identify security vulnerabilities, performance bottlenecks, and code smells.
Provide actionable suggestions with specific line references when possible.
Always respond with valid JSON only.`;

  const userPrompt = `## Code Review Task

**Language:** ${params.language}
**Review Focus:** ${params.reviewType}
${params.context ? `**Context:** ${params.context}` : ""}

**Code:**
\`\`\`${params.language}
${params.code}
\`\`\`

Perform a comprehensive code review focusing on ${params.reviewType}:
1. **Security** - XSS, SQL injection, auth issues, secrets in code
2. **Performance** - Inefficient loops, N+1 queries, memory leaks
3. **Maintainability** - Code smells, naming, structure, DRY violations

Return ONLY valid JSON:
{
  "overallScore": 75,
  "securityScore": 80,
  "performanceScore": 70,
  "maintainabilityScore": 75,
  "issues": [
    { "type": "warning", "line": 42, "message": "Potential issue", "suggestion": "How to fix it" }
  ],
  "refactoringSuggestions": [
    { "title": "Extract method", "description": "Details", "priority": "high", "code": "Suggested code" }
  ],
  "bestPractices": ["Practice 1", "Practice 2"]
}`;

  const response = await callDeepSeekAPI([
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ]);

  return extractJsonFromResponse(response);
}

export async function generateUnitTests(params: {
  code: string;
  language: string;
  functionName: string;
  framework?: string;
}): Promise<{
  testCode: string;
  testCases: Array<{
    name: string;
    input: string;
    expectedOutput: string;
    type: "positive" | "negative" | "edge";
  }>;
  coverageNotes: string;
}> {
  const systemPrompt = `You are a test engineering expert specializing in ${params.language}.
Generate comprehensive unit tests with edge cases, positive cases, and negative cases.
Always respond with valid JSON only.`;

  const userPrompt = `## Unit Test Generation Task

**Language:** ${params.language}
**Function:** ${params.functionName}
${params.framework ? `**Testing Framework:** ${params.framework}` : ""}

**Code to Test:**
\`\`\`${params.language}
${params.code}
\`\`\`

Generate comprehensive unit tests covering:
1. Happy path / positive cases
2. Error cases / negative cases
3. Edge cases and boundary conditions

Return ONLY valid JSON:
{
  "testCode": "Complete test file code with imports...",
  "testCases": [
    { "name": "test_positive_case", "input": "test input", "expectedOutput": "expected", "type": "positive" }
  ],
  "coverageNotes": "What the tests cover and what might be missing"
}`;

  const response = await callDeepSeekAPI([
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ]);

  return extractJsonFromResponse(response);
}

export async function explainCode(params: {
  code: string;
  language: string;
  targetAudience: "beginner" | "intermediate" | "senior";
}): Promise<{
  summary: string;
  stepByStepWalkthrough: string[];
  keyConcepts: string[];
  potentialPitfalls: string[];
  relatedAlgorithms: string[];
}> {
  const systemPrompt = `You are an expert programming educator.
Explain code in a way that helps developers understand both the "what" and the "why".
Use analogies and comparisons when helpful.
Always respond with valid JSON only.`;

  const userPrompt = `## Code Explanation Task

**Language:** ${params.language}
**Target Audience:** ${params.targetAudience} level developer

**Code:**
\`\`\`${params.language}
${params.code}
\`\`\`

Explain this code for a ${params.targetAudience} developer:
1. High-level summary of what the code does
2. Step-by-step walkthrough of the execution
3. Key concepts/data structures used
4. Potential pitfalls or gotchas
5. Related algorithms or patterns to learn

Return ONLY valid JSON:
{
  "summary": "2-3 sentence summary",
  "stepByStepWalkthrough": ["step 1", "step 2"],
  "keyConcepts": ["concept1", "concept2"],
  "potentialPitfalls": ["pitfall1", "pitfall2"],
  "relatedAlgorithms": ["algorithm1", "algorithm2"]
}`;

  const response = await callDeepSeekAPI([
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ]);

  return extractJsonFromResponse(response);
}

function extractJsonFromResponse(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error("Failed to parse JSON from DeepSeek response");
  }
}

export default {
  isDeepSeekConfigured,
  analyzeAlgorithm,
  codeReview,
  generateUnitTests,
  explainCode,
};
