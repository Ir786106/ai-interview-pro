import mongoose, { Document, Schema } from "mongoose";

export interface ICompanyDocument extends Document {
  name: string;
  slug: string;
  logo?: string;
  city: string[];
  type: string;
  tier: number;
  website?: string;
  employeeCount?: string;
  founded?: number;
  positions: string[];
  techStack: string[];
  interviewStyle?: string;
  difficulty: string;
  focusAreas?: string[];
  salaryRange?: { junior?: string; mid?: string; senior?: string };
  culture?: string;
  interviewRounds?: number;
  avgRating?: number;
  tags?: string[];
  hasOATest?: boolean;
  perksNote?: string;
}

const companySchema = new Schema<ICompanyDocument>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    logo: String,
    city: { type: [String], default: [] },
    type: { type: String, required: true },
    tier: { type: Number, required: true },
    website: String,
    employeeCount: String,
    founded: Number,
    positions: { type: [String], default: [] },
    techStack: { type: [String], default: [] },
    interviewStyle: String,
    difficulty: { type: String, required: true },
    focusAreas: [String],
    salaryRange: {
      junior: String,
      mid: String,
      senior: String,
    },
    culture: String,
    interviewRounds: Number,
    avgRating: Number,
    tags: [String],
    hasOATest: Boolean,
    perksNote: String,
  },
  { timestamps: true }
);

companySchema.index({ name: "text", type: "text", techStack: "text" });

export const Company = mongoose.model<ICompanyDocument>("Company", companySchema);
