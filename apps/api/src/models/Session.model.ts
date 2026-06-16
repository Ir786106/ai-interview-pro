import mongoose, { Document, Schema, Types } from "mongoose";

export interface IStageAnswer {
  questionId: string;
  answer: string;
  correct?: boolean;
  timeTakenMs: number;
}

export interface IQuizStage {
  questions: Record<string, unknown>[];
  answers: IStageAnswer[];
  score?: number;
  weakTopics: string[];
  strongTopics: string[];
  adaptivePath: string[];
  timeTakenSecs?: number;
  completedAt?: Date;
}

export interface IAptitudeStage {
  questions: Record<string, unknown>[];
  answers: IStageAnswer[];
  score?: number;
  timeTakenSecs?: number;
  completedAt?: Date;
}

export interface IWrittenStage {
  codingProblems: Array<{
    problemId: string;
    title?: string;
    description?: string;
    constraints?: string[];
    starterCode?: Record<string, string>;
    testCases?: Array<{ input: string; output: string; isHidden: boolean }>;
    language: string;
    code: string;
    testResults: unknown[];
    aiEvaluation: unknown;
    score: number;
    timeTakenSecs: number;
  }>;
  conceptAnswers: Array<{
    questionId: string;
    question?: string;
    topic?: string;
    expectedKeywords?: string[];
    answer: string;
    aiEvaluation: unknown;
    score: number;
  }>;
  behavioralAnswers: Array<{
    questionId: string;
    question?: string;
    topic?: string;
    answer: string;
    aiEvaluation: unknown;
    score: number;
  }>;
  overallScore?: number;
  completedAt?: Date;
}

export interface IVideoStage {
  questionsAsked: unknown[];
  transcripts: Array<{
    questionId: string;
    transcript: string;
    durationSecs: number;
    aiEvaluation: unknown;
    score?: number;
  }>;
  monitoringData: {
    avgEyeContactScore: number;
    avgConfidenceScore: number;
    avgEngagementScore: number;
    totalFillerWords: number;
    avgWordsPerMinute: number;
    integrityScore: number;
    flags: string[];
    expressionTimeline: unknown[];
  };
  overallScore?: number;
  recordingUrl?: string;
  completedAt?: Date;
}

export interface IHrStage {
  questionsAsked: unknown[];
  answers: unknown[];
  overallScore?: number;
  completedAt?: Date;
}

export interface IFinalReport {
  overallScore: number;
  grade: "A+" | "A" | "B+" | "B" | "C+" | "C" | "D" | "F";
  dimensionScores: {
    aptitude: number;
    technical: number;
    coding: number;
    communication: number;
    integrity: number;
  };
  strengths: string[];
  weaknesses: string[];
  improvementPlan: Array<{
    priority: number;
    topic: string;
    action: string;
    resources: string[];
  }>;
  predictedHireability: number;
  comparedToOthers: string;
  aiSummary: string;
  nextSteps: string[];
  companiesSuggested: string[];
}

export interface IMLPredictions {
  predictedFinalScore?: number;
  clusterAssignment?: string;
  integrityRisk?: "low" | "medium" | "high";
}

export interface ISessionDocument extends Document {
  userId: Types.ObjectId;
  companyId: Types.ObjectId;
  position: string;
  level: "junior" | "mid" | "senior";
  status: "pending" | "in-progress" | "completed" | "abandoned" | "expired";
  currentStage: "aptitude" | "quiz" | "written" | "video" | "hr" | "completed";
  stages: {
    aptitude?: IAptitudeStage;
    quiz?: IQuizStage;
    written?: IWrittenStage;
    video?: IVideoStage;
    hr?: IHrStage;
  };
  finalReport?: IFinalReport;
  mlPredictions?: IMLPredictions;
  completedAt?: Date;
}

const stageAnswerSchema = new Schema({
  questionId: String,
  answer: String,
  correct: Boolean,
  timeTakenMs: Number,
});

const sessionSchema = new Schema<ISessionDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    position: { type: String, required: true },
    level: { type: String, enum: ["junior", "mid", "senior"], required: true },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed", "abandoned", "expired"],
      default: "pending",
    },
    currentStage: {
      type: String,
      enum: ["aptitude", "quiz", "written", "video", "hr", "completed"],
      default: "aptitude",
    },
    stages: {
      aptitude: {
        questions: [Schema.Types.Mixed],
        answers: [stageAnswerSchema],
        score: Number,
        timeTakenSecs: Number,
        completedAt: Date,
      },
      quiz: {
        questions: [Schema.Types.Mixed],
        answers: [stageAnswerSchema],
        score: Number,
        weakTopics: { type: [String], default: [] },
        strongTopics: { type: [String], default: [] },
        adaptivePath: { type: [String], default: [] },
        timeTakenSecs: Number,
        completedAt: Date,
      },
      written: {
        codingProblems: [Schema.Types.Mixed],
        conceptAnswers: [Schema.Types.Mixed],
        behavioralAnswers: [Schema.Types.Mixed],
        overallScore: Number,
        completedAt: Date,
      },
      video: {
        questionsAsked: [Schema.Types.Mixed],
        transcripts: [Schema.Types.Mixed],
        monitoringData: Schema.Types.Mixed,
        overallScore: Number,
        recordingUrl: String,
        completedAt: Date,
      },
      hr: {
        questionsAsked: [Schema.Types.Mixed],
        answers: [Schema.Types.Mixed],
        overallScore: Number,
        completedAt: Date,
      },
    },
    finalReport: Schema.Types.Mixed,
    mlPredictions: Schema.Types.Mixed,
    completedAt: Date,
  },
  { timestamps: true }
);

export const Session = mongoose.model<ISessionDocument>("Session", sessionSchema);
