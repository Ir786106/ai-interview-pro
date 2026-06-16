import mongoose, { Document, Schema, Types } from "mongoose";

export interface IMLTrainingDataDocument extends Document {
  sessionId: Types.ObjectId;
  userId: Types.ObjectId;
  companyId: Types.ObjectId;
  position: string;
  level: string;
  
  // Quiz stage data
  quizAnswers: Array<{
    questionId: string;
    answer: string;
    correct: boolean;
    timeTakenMs: number;
    topic: string;
    difficulty: string;
  }>;
  quizScore: number;
  weakTopics: string[];
  strongTopics: string[];
  
  // Aptitude stage data
  aptitudeAnswers: Array<{
    questionId: string;
    answer: string;
    correct: boolean;
    timeTakenMs: number;
    questionType: string;
  }>;
  aptitudeScore: number;
  
  // Written stage data
  codingScores: number[];
  conceptScores: number[];
  writtenScore: number;
  
  // Video stage data
  eyeContactScore: number;
  confidenceScore: number;
  engagementScore: number;
  fillerWordRate: number;
  wordsPerMinute: number;
  integrityScore: number;
  videoScore: number;
  
  // HR stage data
  hrScore: number;
  
  // Overall metrics
  overallScore: number;
  timeSpentTotalSecs: number;
  
  // ML labels (for supervised learning)
  labels?: {
    difficultyLevel?: "easy" | "medium" | "hard";
    skillCluster?: string;
    hireability?: "low" | "medium" | "high";
    cheatingDetected?: boolean;
  };
  
  // Model predictions (for evaluation)
  predictions?: {
    adaptiveDifficulty?: number;
    scorePrediction?: number;
    cheatProbability?: number;
    expressionAnalysis?: Record<string, number>;
  };
  
  // Feature vectors (for ML models)
  features?: {
    quizPerformance: number[];
    aptitudePerformance: number[];
    behavioralMetrics: number[];
    temporalPatterns: number[];
  };
}

const mlTrainingDataSchema = new Schema<IMLTrainingDataDocument>(
  {
    sessionId: { type: Schema.Types.ObjectId, ref: "Session", required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    position: { type: String, required: true },
    level: { type: String, required: true },
    
    quizAnswers: [
      {
        questionId: String,
        answer: String,
        correct: Boolean,
        timeTakenMs: Number,
        topic: String,
        difficulty: String,
      },
    ],
    quizScore: Number,
    weakTopics: [String],
    strongTopics: [String],
    
    aptitudeAnswers: [
      {
        questionId: String,
        answer: String,
        correct: Boolean,
        timeTakenMs: Number,
        questionType: String,
      },
    ],
    aptitudeScore: Number,
    
    codingScores: [Number],
    conceptScores: [Number],
    writtenScore: Number,
    
    eyeContactScore: Number,
    confidenceScore: Number,
    engagementScore: Number,
    fillerWordRate: Number,
    wordsPerMinute: Number,
    integrityScore: Number,
    videoScore: Number,
    
    hrScore: Number,
    
    overallScore: Number,
    timeSpentTotalSecs: Number,
    
    labels: Schema.Types.Mixed,
    predictions: Schema.Types.Mixed,
    features: Schema.Types.Mixed,
  },
  { timestamps: true }
);

mlTrainingDataSchema.index({ userId: 1, createdAt: -1 });
mlTrainingDataSchema.index({ companyId: 1, overallScore: -1 });

export const MLTrainingData = mongoose.model<IMLTrainingDataDocument>("MLTrainingData", mlTrainingDataSchema);
