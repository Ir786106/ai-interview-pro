import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().min(6).max(128),
  university: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
});

export const resetPasswordSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
  newPassword: z.string().min(6).max(128),
});

export const startSessionSchema = z.object({
  companyId: z.string().min(1),
  position: z.string().min(1),
  level: z.enum(["junior", "mid", "senior"]),
});

export const quizAnswerSchema = z.object({
  sessionId: z.string().min(1),
  questionId: z.string().min(1),
  answer: z.string().min(1),
  timeTakenMs: z.number().min(0),
});

export const aptitudeAnswerSchema = quizAnswerSchema;

export const SUBSCRIPTION_PLANS = {
  free: {
    price: 0,
    currency: "PKR",
    limits: {
      sessionsPerMonth: 3,
      stages: ["quiz"],
      videoInterview: false,
      codingEditor: false,
      detailedReport: false,
    },
  },
  pro: {
    price: 999,
    currency: "PKR",
    period: "monthly",
    limits: {
      sessionsPerMonth: 30,
      stages: ["aptitude", "quiz", "written", "video", "hr"],
      videoInterview: true,
      codingEditor: true,
      detailedReport: true,
    },
  },
  enterprise: {
    price: 4999,
    currency: "PKR",
    period: "monthly",
    limits: {
      sessionsPerMonth: -1,
      stages: "all",
      teamAccess: true,
      customBranding: true,
    },
  },
} as const;

export function formatPKR(amount: number): string {
  return `PKR ${amount.toLocaleString("en-PK")}`;
}

export function calculateGrade(score: number): string {
  if (score >= 95) return "A+";
  if (score >= 90) return "A";
  if (score >= 85) return "B+";
  if (score >= 80) return "B";
  if (score >= 75) return "C+";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty.toLowerCase()) {
    case "easy":
      return "text-green-400";
    case "medium":
      return "text-yellow-400";
    case "hard":
      case "very-hard":
      return "text-red-400";
    default:
      return "text-gray-400";
  }
}

export function getTierLabel(tier: number): string {
  switch (tier) {
    case 1:
      return "Enterprise";
    case 2:
      return "Software House";
    case 3:
      return "Startup";
    default:
      return "Other";
  }
}

export function getTierColor(tier: number): string {
  switch (tier) {
    case 1:
      return "bg-purple-500/20 text-purple-400";
    case 2:
      return "bg-blue-500/20 text-blue-400";
    case 3:
      return "bg-green-500/20 text-green-400";
    default:
      return "bg-gray-500/20 text-gray-400";
  }
}

export const QUIZ_CATEGORIES = {
  "Software Engineer / Full Stack": {
    "Data Structures & Algorithms": 25,
    "OOP & Design Patterns": 20,
    "Database & SQL": 20,
    "Computer Networks": 10,
    "Operating Systems": 10,
    "Company Tech Stack": 15,
  },
  "Frontend Developer": {
    "JavaScript / ES6+ / TypeScript": 30,
    "React / Vue / Angular": 25,
    "CSS / HTML5 / Web APIs": 20,
    "Performance & Optimization": 15,
    "Testing (Jest, RTL)": 10,
  },
  "Backend Developer": {
    "REST APIs & GraphQL": 25,
    "Database Design & SQL": 25,
    "System Design Basics": 20,
    "Security & Auth": 15,
    "Caching & Message Queues": 15,
  },
  "DevOps Engineer": {
    "Docker & Kubernetes": 30,
    "CI/CD Pipelines": 20,
    "Cloud (AWS/Azure/GCP)": 25,
    "Networking & Security": 15,
    "Monitoring & Logging": 10,
  },
  "Mobile Developer (Flutter)": {
    "Dart & Flutter Widgets": 35,
    "State Management": 20,
    "Mobile UX Patterns": 15,
    "Platform APIs": 15,
    "Performance": 15,
  },
  "Data Scientist / ML Engineer": {
    "Python & Libraries": 25,
    "ML Algorithms & Theory": 30,
    "Statistics & Probability": 20,
    "Data Processing & ETL": 15,
    "Deep Learning Basics": 10,
  },
  "QA Engineer": {
    "Testing Fundamentals": 30,
    "Test Automation (Selenium/Cypress/Playwright)": 25,
    "API Testing": 20,
    "Performance Testing": 15,
    "Test Strategy & Planning": 10,
  },
} as const;

export const APTITUDE_CONFIG = {
  logicalReasoning: 30,
  quantitativeAptitude: 25,
  verbalReasoning: 20,
  abstractReasoning: 15,
  criticalThinking: 10,
} as const;
