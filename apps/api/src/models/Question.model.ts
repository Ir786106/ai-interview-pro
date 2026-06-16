import mongoose, { Document, Schema, Types } from "mongoose";

export interface IQuestionDocument extends Document {
  companyId: Types.ObjectId;
  type: "mcq" | "aptitude" | "coding" | "concept" | "behavioral" | "video" | "hr";
  question: string;
  options?: Record<string, string>;
  correct?: string;
  explanation: string;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  questionType?: string;
  timeEstimate?: number;
  companyRelevance?: string;
  tags: string[];
  usageCount: number;
  avgRating: number;
  generatedBy: "ai" | "manual";
  language?: string;
  testCases?: Array<{
    input: string;
    output: string;
    isHidden: boolean;
  }>;
  constraints?: string[];
}

const questionSchema = new Schema<IQuestionDocument>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true, index: true },
    type: {
      type: String,
      enum: ["mcq", "aptitude", "coding", "concept", "behavioral", "video", "hr"],
      required: true,
    },
    question: { type: String, required: true },
    options: { type: Map, of: String },
    correct: String,
    explanation: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
    questionType: String,
    timeEstimate: Number,
    companyRelevance: String,
    tags: { type: [String], default: [] },
    usageCount: { type: Number, default: 0 },
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
    generatedBy: { type: String, enum: ["ai", "manual"], default: "ai" },
    language: String,
    testCases: [
      {
        input: String,
        output: String,
        isHidden: { type: Boolean, default: false },
      },
    ],
    constraints: [String],
  },
  { timestamps: true }
);

questionSchema.index({ companyId: 1, type: 1, topic: 1, difficulty: 1 });
questionSchema.index({ type: 1, topic: 1 });

export const Question = mongoose.model<IQuestionDocument>("Question", questionSchema);
