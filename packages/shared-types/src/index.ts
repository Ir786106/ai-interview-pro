import { z } from "zod";

export const UserRoleSchema = z.enum(["candidate", "admin", "company_rep"]);
export const SubscriptionPlanSchema = z.enum(["free", "pro", "enterprise"]);
export const SkillLevelSchema = z.enum(["Beginner", "Developing", "Proficient", "Expert"]);
export const SessionStatusSchema = z.enum(["pending", "in-progress", "completed", "abandoned", "expired"]);
export const SessionStageSchema = z.enum(["aptitude", "quiz", "written", "video", "hr", "completed"]);
export const ExperienceLevelSchema = z.enum(["junior", "mid", "senior"]);
export const DifficultySchema = z.enum(["easy", "medium", "hard", "easy-medium", "medium-hard", "very-hard"]);

export const UserProfileSchema = z.object({
  avatar: z.string().url().optional(),
  phone: z.string().optional(),
  city: z.string().optional(),
  university: z.string().optional(),
  degree: z.string().optional(),
  graduationYear: z.number().optional(),
  github: z.string().url().optional(),
  linkedin: z.string().url().optional(),
  portfolio: z.string().url().optional(),
  resumeUrl: z.string().url().optional(),
  skills: z.array(z.string()).default([]),
  experience: z.number().default(0),
  targetRoles: z.array(z.string()).default([]),
  targetCompanies: z.array(z.string()).default([]),
  bio: z.string().max(500).optional(),
});

export const UserStatsSchema = z.object({
  totalSessions: z.number().default(0),
  completedSessions: z.number().default(0),
  avgOverallScore: z.number().default(0),
  avgQuizScore: z.number().default(0),
  avgCodingScore: z.number().default(0),
  avgVideoScore: z.number().default(0),
  bestScore: z.number().default(0),
  streak: z.number().default(0),
  lastActive: z.date().optional(),
  skillLevel: SkillLevelSchema.default("Beginner"),
  globalRank: z.number().optional(),
  weeklyRank: z.number().optional(),
  xpPoints: z.number().default(0),
  badges: z.array(z.string()).default([]),
});

export const UserSubscriptionSchema = z.object({
  plan: SubscriptionPlanSchema.default("free"),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  sessionsUsedThisMonth: z.number().default(0),
});

export const UserPreferencesSchema = z.object({
  language: z.enum(["en", "ur"]).default("en"),
  theme: z.enum(["dark", "light"]).default("dark"),
  emailNotifications: z.boolean().default(true),
  weeklyReport: z.boolean().default(true),
  ttsEnabled: z.boolean().default(true),
  ttsVoice: z.string().default("default"),
  ttsSpeed: z.number().min(0.5).max(2).default(1),
});

export const UserSchema = z.object({
  _id: z.string(),
  name: z.string().min(2).max(50),
  email: z.string().email(),
  role: UserRoleSchema.default("candidate"),
  profile: UserProfileSchema,
  stats: UserStatsSchema,
  subscription: UserSubscriptionSchema,
  preferences: UserPreferencesSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CompanySchema = z.object({
  _id: z.string().optional(),
  name: z.string(),
  slug: z.string(),
  logo: z.string().optional(),
  city: z.array(z.string()),
  type: z.string(),
  tier: z.number(),
  website: z.string().optional(),
  employeeCount: z.string().optional(),
  founded: z.number().optional(),
  positions: z.array(z.string()),
  techStack: z.array(z.string()),
  interviewStyle: z.string().optional(),
  difficulty: z.string(),
  focusAreas: z.array(z.string()).optional(),
  salaryRange: z
    .object({
      junior: z.string().optional(),
      mid: z.string().optional(),
      senior: z.string().optional(),
    })
    .optional(),
  culture: z.string().optional(),
  interviewRounds: z.number().optional(),
  avgRating: z.number().optional(),
  tags: z.array(z.string()).optional(),
  hasOATest: z.boolean().optional(),
  perksNote: z.string().optional(),
});

export const McqQuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  options: z.record(z.string()),
  correct: z.string(),
  explanation: z.string(),
  topic: z.string().optional(),
  questionType: z.string().optional(),
  difficulty: z.string(),
  timeEstimate: z.number().optional(),
  companyRelevance: z.string().optional(),
});

export const AptitudeQuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  questionType: z.enum(["logical", "quantitative", "verbal", "abstract", "critical"]),
  options: z.record(z.string()),
  correct: z.string(),
  explanation: z.string(),
  difficulty: z.string(),
  timeEstimate: z.number().optional(),
});

export const QuestionSchema = z.object({
  _id: z.string().optional(),
  companyId: z.string(),
  type: z.enum(["mcq", "aptitude", "coding", "concept", "behavioral", "video", "hr"]),
  question: z.string(),
  options: z.record(z.string()).optional(),
  correct: z.string().optional(),
  explanation: z.string(),
  topic: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  questionType: z.string().optional(),
  timeEstimate: z.number().optional(),
  companyRelevance: z.string().optional(),
  tags: z.array(z.string()),
  usageCount: z.number(),
  avgRating: z.number(),
  generatedBy: z.enum(["ai", "manual"]),
  language: z.string().optional(),
  testCases: z.array(z.object({
    input: z.string(),
    output: z.string(),
    isHidden: z.boolean(),
  })).optional(),
  constraints: z.array(z.string()).optional(),
});

export const WrittenStageSchema = z.object({
  codingProblems: z.array(z.object({
    problemId: z.string(),
    language: z.string(),
    code: z.string(),
    testResults: z.any(),
    aiEvaluation: z.any(),
    score: z.number(),
    timeTakenSecs: z.number(),
  })),
  conceptAnswers: z.array(z.object({
    questionId: z.string(),
    answer: z.string(),
    aiEvaluation: z.any(),
    score: z.number(),
  })),
  behavioralAnswers: z.array(z.any()),
  overallScore: z.number().optional(),
  completedAt: z.date().optional(),
});

export const VideoStageSchema = z.object({
  questionsAsked: z.array(z.any()),
  transcripts: z.array(z.object({
    questionId: z.string(),
    transcript: z.string(),
    durationSecs: z.number(),
    aiEvaluation: z.any(),
  })),
  monitoringData: z.object({
    avgEyeContactScore: z.number(),
    avgConfidenceScore: z.number(),
    avgEngagementScore: z.number(),
    totalFillerWords: z.number(),
    avgWordsPerMinute: z.number(),
    integrityScore: z.number(),
    flags: z.array(z.string()),
    expressionTimeline: z.array(z.any()),
  }),
  overallScore: z.number().optional(),
  recordingUrl: z.string().optional(),
  completedAt: z.date().optional(),
});

export const HrStageSchema = z.object({
  questionsAsked: z.array(z.any()),
  answers: z.array(z.any()),
  overallScore: z.number().optional(),
  completedAt: z.date().optional(),
});

export const FinalReportSchema = z.object({
  overallScore: z.number(),
  grade: z.enum(["A+", "A", "B+", "B", "C+", "C", "D", "F"]),
  dimensionScores: z.object({
    aptitude: z.number(),
    technical: z.number(),
    coding: z.number(),
    communication: z.number(),
    integrity: z.number(),
  }),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  improvementPlan: z.array(z.object({
    priority: z.number(),
    topic: z.string(),
    action: z.string(),
    resources: z.array(z.string()),
  })),
  predictedHireability: z.number(),
  comparedToOthers: z.string(),
  aiSummary: z.string(),
  nextSteps: z.array(z.string()),
  companiesSuggested: z.array(z.string()),
});

export const SessionSchema = z.object({
  _id: z.string().optional(),
  userId: z.string(),
  companyId: z.string(),
  position: z.string(),
  level: ExperienceLevelSchema,
  status: SessionStatusSchema,
  currentStage: SessionStageSchema,
  stages: z.object({
    aptitude: z.object({
      questions: z.array(z.any()),
      answers: z.array(z.any()),
      score: z.number().optional(),
      timeTakenSecs: z.number().optional(),
      completedAt: z.date().optional(),
    }).optional(),
    quiz: z.object({
      questions: z.array(z.any()),
      answers: z.array(z.any()),
      score: z.number().optional(),
      weakTopics: z.array(z.string()),
      strongTopics: z.array(z.string()),
      adaptivePath: z.array(z.string()),
      timeTakenSecs: z.number().optional(),
      completedAt: z.date().optional(),
    }).optional(),
    written: WrittenStageSchema.optional(),
    video: VideoStageSchema.optional(),
    hr: HrStageSchema.optional(),
  }),
  finalReport: FinalReportSchema.optional(),
  mlPredictions: z.object({
    predictedFinalScore: z.number().optional(),
    clusterAssignment: z.string().optional(),
    integrityRisk: z.enum(["low", "medium", "high"]).optional(),
  }).optional(),
  completedAt: z.date().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type User = z.infer<typeof UserSchema>;
export type Company = z.infer<typeof CompanySchema>;
export type McqQuestion = z.infer<typeof McqQuestionSchema>;
export type AptitudeQuestion = z.infer<typeof AptitudeQuestionSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type Session = z.infer<typeof SessionSchema>;
export type SessionStatus = z.infer<typeof SessionStatusSchema>;
export type SessionStage = z.infer<typeof SessionStageSchema>;
export type ExperienceLevel = z.infer<typeof ExperienceLevelSchema>;
