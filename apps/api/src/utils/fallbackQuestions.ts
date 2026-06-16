import { randomUUID } from "crypto";
import { ICompanyDocument } from "../models/Company.model";

export function fallbackMcqQuestions(
  company: ICompanyDocument,
  position: string,
  difficulty: string,
  count: number
): Record<string, unknown>[] {
  const stack = company.techStack.slice(0, 3).join(", ") || "JavaScript, Node.js";
  const templates = [
    {
      question: `At ${company.name}, a ${position} needs to optimize a REST API that handles JazzCash payment callbacks. Which approach best prevents duplicate transaction processing?`,
      options: {
        A: "Store each callback in memory and compare",
        B: "Use idempotency keys with database unique constraints",
        C: "Retry failed callbacks without checking status",
        D: "Process all callbacks in parallel without locking",
      },
      correct: "B",
      explanation:
        "Idempotency keys with unique constraints ensure duplicate callbacks are safely ignored — standard practice in Pakistani fintech integrations.",
      topic: "REST APIs & Security",
      difficulty,
      companyRelevance: `Payment integration scenarios at ${company.name}`,
    },
    {
      question: `You're building a feature for ${company.name} using ${stack}. Which pattern helps decouple business logic from data access?`,
      options: {
        A: "Singleton for all database calls",
        B: "Repository pattern with service layer",
        C: "Global variables for shared state",
        D: "Copy-paste queries in every controller",
      },
      correct: "B",
      explanation: "Repository pattern separates data access from business logic, improving testability and maintainability.",
      topic: "OOP & Design Patterns",
      difficulty,
      companyRelevance: `Architecture standards at ${company.name}`,
    },
    {
      question: `A ${position} at ${company.name} notices slow SQL queries on a production MySQL database. What is the FIRST step?`,
      options: {
        A: "Add indexes on all columns immediately",
        B: "Analyze query execution plan and identify bottlenecks",
        C: "Migrate to MongoDB",
        D: "Increase server RAM without investigation",
      },
      correct: "B",
      explanation: "Always analyze execution plans before optimizing — indexes help only when targeting the right columns.",
      topic: "Database & SQL",
      difficulty,
      companyRelevance: `Database performance at Pakistani software houses`,
    },
    {
      question: `In a Pakistani software house like ${company.name}, what does SOLID's 'D' (Dependency Inversion) mean in practice?`,
      options: {
        A: "High-level modules depend on low-level module details",
        B: "Both depend on abstractions, not concrete implementations",
        C: "Use inheritance everywhere",
        D: "Avoid interfaces to reduce code",
      },
      correct: "B",
      explanation: "Dependency inversion means depending on abstractions (interfaces) so implementations can change without breaking callers.",
      topic: "OOP & Design Patterns",
      difficulty,
      companyRelevance: "Common OOP interview topic in Pakistan",
    },
    {
      question: `Which HTTP status code should return when a user submits invalid data to a ${company.name} API endpoint?`,
      options: { A: "200 OK", B: "400 Bad Request", C: "500 Internal Server Error", D: "404 Not Found" },
      correct: "B",
      explanation: "400 Bad Request indicates client-side validation errors — the correct REST convention.",
      topic: "REST APIs",
      difficulty,
      companyRelevance: "API design fundamentals",
    },
  ];

  const result: Record<string, unknown>[] = [];
  for (let i = 0; i < count; i++) {
    const t = templates[i % templates.length];
    result.push({ ...t, id: `quiz-fb-${randomUUID().slice(0, 8)}` });
  }
  return result;
}

export function fallbackAptitudeQuestions(companyName: string, count: number): Record<string, unknown>[] {
  const templates = [
    {
      question: `If a developer at ${companyName} completes 40% of a sprint in 4 days, how many days for the full sprint at same pace?`,
      questionType: "quantitative",
      options: { A: "8 days", B: "10 days", C: "12 days", D: "16 days" },
      correct: "B",
      explanation: "40% in 4 days → 100% in 4 × (100/40) = 10 days.",
      difficulty: "medium",
      timeEstimate: 60,
    },
    {
      question: "Complete the sequence: 2, 6, 12, 20, 30, ?",
      questionType: "logical",
      options: { A: "40", B: "42", C: "44", D: "46" },
      correct: "B",
      explanation: "Differences: +4, +6, +8, +10, so next is +12 → 30+12=42.",
      difficulty: "medium",
      timeEstimate: 45,
    },
    {
      question: "All efficient algorithms are optimal. Some optimal algorithms are greedy. Which is necessarily true?",
      questionType: "verbal",
      options: {
        A: "All greedy algorithms are efficient",
        B: "Some efficient algorithms may be greedy",
        C: "No greedy algorithm is efficient",
        D: "All optimal algorithms are efficient",
      },
      correct: "B",
      explanation: "Since some optimal algorithms are greedy, and efficient algorithms can be optimal, some efficient may be greedy.",
      difficulty: "medium",
      timeEstimate: 90,
    },
    {
      question: "A team has 5 developers. Each pair must code-review once. How many reviews total?",
      questionType: "quantitative",
      options: { A: "5", B: "10", C: "15", D: "20" },
      correct: "B",
      explanation: "C(5,2) = 5×4/2 = 10 unique pairs.",
      difficulty: "easy",
      timeEstimate: 60,
    },
    {
      question: "SYNONYM: PRAGMATIC",
      questionType: "verbal",
      options: { A: "Theoretical", B: "Practical", C: "Emotional", D: "Artistic" },
      correct: "B",
      explanation: "Pragmatic means practical and realistic.",
      difficulty: "easy",
      timeEstimate: 30,
    },
  ];

  const result: Record<string, unknown>[] = [];
  for (let i = 0; i < count; i++) {
    const t = templates[i % templates.length];
    result.push({ ...t, id: `apt-fb-${randomUUID().slice(0, 8)}` });
  }
  return result;
}

export function fallbackWrittenQuestions(companyName: string, position: string, level: string) {
  const codingProblems = [
    {
      id: "code-fb-1",
      title: "Find Unique Items in Array",
      description: "Given an array of integers `arr`, write a function that returns a new array containing only the unique elements. The order of elements in the output should match their first occurrence in the input.",
      constraints: ["1 <= arr.length <= 10^5", "-10^9 <= arr[i] <= 10^9"],
      starterCode: {
        javascript: "function uniqueItems(arr) {\n  // Write your code here\n  return [];\n}",
        python: "def unique_items(arr):\n    # Write your code here\n    return []",
        cpp: "#include <vector>\n\nstd::vector<int> uniqueItems(std::vector<int>& arr) {\n    // Write your code here\n    return {};\n}",
        csharp: "using System;\nusing System.Collections.Generic;\n\npublic class Solution {\n    public int[] UniqueItems(int[] arr) {\n        // Write your code here\n        return new int[0];\n    }\n}"
      },
      testCases: [
        { input: "[1, 2, 2, 3, 4, 4, 5]", output: "[1, 2, 3, 4, 5]", isHidden: false },
        { input: "[1, 1, 1]", output: "[1]", isHidden: false },
        { input: "[5, 4, 3, 2, 1]", output: "[5, 4, 3, 2, 1]", isHidden: true }
      ]
    },
    {
      id: "code-fb-2",
      title: "Valid Parentheses",
      description: "Given a string `s` containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. An input string is valid if open brackets are closed by the same type of brackets and closed in the correct order.",
      constraints: ["1 <= s.length <= 10^4", "s consists of parentheses only"],
      starterCode: {
        javascript: "function isValid(s) {\n  // Write your code here\n  return false;\n}",
        python: "def is_valid(s):\n    # Write your code here\n    return False",
        cpp: "#include <string>\n\nbool isValid(std::string s) {\n    // Write your code here\n    return false;\n}",
        csharp: "using System;\n\npublic class Solution {\n    public bool IsValid(string s) {\n        // Write your code here\n        return false;\n    }\n}"
      },
      testCases: [
        { input: "\"()\"", output: "true", isHidden: false },
        { input: "\"()[]{}\"", output: "true", isHidden: false },
        { input: "\"(]\"", output: "false", isHidden: true }
      ]
    },
    {
      id: "code-fb-3",
      title: "Climbing Stairs",
      description: "You are climbing a staircase. It takes `n` steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
      constraints: ["1 <= n <= 45"],
      starterCode: {
        javascript: "function climbStairs(n) {\n  // Write your code here\n  return 0;\n}",
        python: "def climb_stairs(n):\n    # Write your code here\n    return 0",
        cpp: "int climbStairs(int n) {\n    // Write your code here\n    return 0;\n}",
        csharp: "public class Solution {\n    public int ClimbStairs(int n) {\n        // Write your code here\n        return 0;\n    }\n}"
      },
      testCases: [
        { input: "2", output: "2", isHidden: false },
        { input: "3", output: "3", isHidden: false },
        { input: "5", output: "8", isHidden: true }
      ]
    }
  ];

  const conceptAnswers = [
    {
      id: "concept-fb-1",
      question: "Explain the difference between REST APIs and GraphQL. When would you choose one over the other in a project?",
      topic: "System Design & REST",
      expectedKeywords: ["REST", "GraphQL", "over-fetching", "endpoint", "query", "schema"]
    },
    {
      id: "concept-fb-2",
      question: "What is database normalization? Explain 1NF, 2NF, and 3NF with a simple real-world example.",
      topic: "Database Design",
      expectedKeywords: ["normalization", "redundancy", "1NF", "2NF", "3NF", "dependency", "primary key"]
    },
    {
      id: "concept-fb-3",
      question: "Describe what the 'Dependency Inversion Principle' is and how it helps write cleaner code.",
      topic: "OOP & SOLID Principles",
      expectedKeywords: ["dependency inversion", "abstractions", "decoupling", "SOLID", "interface", "dependency injection"]
    },
    {
      id: "concept-fb-4",
      question: "Explain microservices architecture versus monolithic architecture. What are the key trade-offs?",
      topic: "System Design",
      expectedKeywords: ["microservices", "monolithic", "scalability", "complexity", "database", "network latency"]
    },
    {
      id: "concept-fb-5",
      question: "What is caching? Explain the differences between Redis caching and client-side (HTTP) caching.",
      topic: "Performance & Caching",
      expectedKeywords: ["caching", "Redis", "in-memory", "HTTP headers", "expiration", "latency"]
    }
  ];

  const behavioralAnswers = [
    {
      id: "behavioral-fb-1",
      question: "Describe a challenging technical problem you worked on recently. How did you identify the issue, and what steps did you take to solve it?",
      topic: "Problem Solving"
    },
    {
      id: "behavioral-fb-2",
      question: "How do you handle tight deadlines or changes in project requirements? Give a real scenario from your past experience.",
      topic: "Adaptability & Delivery"
    },
    {
      id: "behavioral-fb-3",
      question: "Tell us about a time when you received constructive feedback on your code or design. How did you react and what did you learn?",
      topic: "Team Collaboration"
    }
  ];

  return { codingProblems, conceptAnswers, behavioralAnswers };
}

export function fallbackVideoScript(companyName: string, position: string, quizScore: number) {
  return [
    {
      questionId: "video-fb-1",
      questionText: `Welcome to your interview at ${companyName}! To start, could you please introduce yourself and walk me through your technical background and experience with MERN stack or relevant backend systems?`,
      expectedPoints: ["introduction", "background", "experience", "stack", "projects"],
      followUp: "That's interesting. What is the most complex project you've worked on recently?",
      timeLimit: 120
    },
    {
      questionId: "video-fb-2",
      questionText: `In software applications, performance is critical. Could you explain the concept of concurrency and how Node.js handles concurrent requests under the hood?`,
      expectedPoints: ["event loop", "single-threaded", "non-blocking IO", "thread pool", "libuv"],
      followUp: "How does this compare to multi-threaded environments like Java or .NET?",
      timeLimit: 90
    },
    {
      questionId: "video-fb-3",
      questionText: `Databases can quickly become a bottleneck. What is the difference between a clustered and a non-clustered index? When would you use one over the other?`,
      expectedPoints: ["clustered index", "non-clustered index", "physical sorting", "pointers", "lookup speed"],
      followUp: "Can you have multiple clustered indexes on a single table?",
      timeLimit: 90
    },
    {
      questionId: "video-fb-4",
      questionText: `Security is a major concern. If you were tasked to secure a new Web REST API for a high-traffic app, what measures would you take?`,
      expectedPoints: ["HTTPS", "JWT", "rate limiting", "cors", "input validation", "helmet"],
      followUp: "How would you secure the storage of user passwords in your database?",
      timeLimit: 90
    },
    {
      questionId: "video-fb-5",
      questionText: `Conflict is natural in teams. Can you describe a situation where you disagreed with a coworker or senior engineer on a design decision? How did you resolve it?`,
      expectedPoints: ["conflict resolution", "communication", "logic", "compromise", "collaboration"],
      followUp: "What did you learn from that experience?",
      timeLimit: 90
    },
    {
      questionId: "video-fb-6",
      questionText: `Let's discuss priority. How do you manage your tasks and maintain quality when you are asked to work under highly tight deadlines with multiple priorities?`,
      expectedPoints: ["prioritization", "scrum", "estimation", "refactoring later", "communication"],
      followUp: "Have you ever missed a deadline, and if so, how did you handle it?",
      timeLimit: 90
    },
    {
      questionId: "video-fb-7",
      questionText: `Thank you for those insights. Finally, do you have any questions for us about the role, the engineering team, or our company culture?`,
      expectedPoints: ["growth", "team", "challenges", "company culture"],
      followUp: "Excellent, thank you. We will get back to you with detailed feedback shortly.",
      timeLimit: 60
    }
  ];
}

