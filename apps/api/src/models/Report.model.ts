import mongoose, { Document, Schema, Types } from "mongoose";

export interface IReportDocument extends Document {
  sessionId: Types.ObjectId;
  userId: Types.ObjectId;
  companyId: Types.ObjectId;
  position: string;
  level: string;
  overallScore: number;
  grade: "A+" | "A" | "B+" | "B" | "C+" | "C" | "D" | "F";
  dimensionScores: {
    aptitude: number;
    technical: number;
    coding: number;
    communication: number;
    integrity: number;
  };
  stageScores: {
    aptitude?: number;
    quiz?: number;
    written?: number;
    video?: number;
    hr?: number;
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
  detailedFeedback: {
    quiz?: unknown;
    written?: unknown;
    video?: unknown;
  };
  userRating?: number;
  feedbackText?: string;
}

const reportSchema = new Schema<IReportDocument>(
  {
    sessionId: { type: Schema.Types.ObjectId, ref: "Session", required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    position: { type: String, required: true },
    level: { type: String, required: true },
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    grade: {
      type: String,
      enum: ["A+", "A", "B+", "B", "C+", "C", "D", "F"],
      required: true,
    },
    dimensionScores: {
      aptitude: { type: Number, required: true, min: 0, max: 100 },
      technical: { type: Number, required: true, min: 0, max: 100 },
      coding: { type: Number, required: true, min: 0, max: 100 },
      communication: { type: Number, required: true, min: 0, max: 100 },
      integrity: { type: Number, required: true, min: 0, max: 100 },
    },
    stageScores: {
      aptitude: Number,
      quiz: Number,
      written: Number,
      video: Number,
      hr: Number,
    },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    improvementPlan: [
      {
        priority: Number,
        topic: String,
        action: String,
        resources: [String],
      },
    ],
    predictedHireability: { type: Number, min: 0, max: 100 },
    comparedToOthers: String,
    aiSummary: { type: String, required: true },
    nextSteps: { type: [String], default: [] },
    companiesSuggested: { type: [String], default: [] },
    detailedFeedback: Schema.Types.Mixed,
    userRating: { type: Number, min: 1, max: 5 },
    feedbackText: String,
  },
  { timestamps: true }
);

reportSchema.index({ userId: 1, createdAt: -1 });
reportSchema.index({ companyId: 1, overallScore: -1 });

export const Report = mongoose.model<IReportDocument>("Report", reportSchema);
