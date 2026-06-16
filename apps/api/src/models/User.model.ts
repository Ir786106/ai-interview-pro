import mongoose, { Document, Schema } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUserDocument extends Document {
  name: string;
  email: string;
  password: string;
  role: "candidate" | "admin" | "company_rep";
  profile: {
    avatar?: string;
    phone?: string;
    city?: string;
    university?: string;
    degree?: string;
    graduationYear?: number;
    github?: string;
    linkedin?: string;
    portfolio?: string;
    resumeUrl?: string;
    skills: string[];
    experience: number;
    targetRoles: string[];
    targetCompanies: string[];
    bio?: string;
  };
  stats: {
    totalSessions: number;
    completedSessions: number;
    avgOverallScore: number;
    avgQuizScore: number;
    avgCodingScore: number;
    avgVideoScore: number;
    bestScore: number;
    streak: number;
    lastActive?: Date;
    skillLevel: "Beginner" | "Developing" | "Proficient" | "Expert";
    globalRank?: number;
    weeklyRank?: number;
    xpPoints: number;
    badges: string[];
  };
  subscription: {
    plan: "free" | "pro" | "enterprise";
    startDate?: Date;
    endDate?: Date;
    sessionsUsedThisMonth: number;
  };
  preferences: {
    language: "en" | "ur";
    theme: "dark" | "light";
    emailNotifications: boolean;
    weeklyReport: boolean;
    ttsEnabled: boolean;
    ttsVoice: string;
    ttsSpeed: number;
  };
  refreshTokens: string[];
  comparePassword(password: string): Promise<boolean>;
  toSafeJSON(): Record<string, unknown>;
}

const userSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["candidate", "admin", "company_rep"], default: "candidate" },
    profile: {
      avatar: String,
      phone: String,
      city: String,
      university: String,
      degree: String,
      graduationYear: Number,
      github: String,
      linkedin: String,
      portfolio: String,
      resumeUrl: String,
      skills: { type: [String], default: [] },
      experience: { type: Number, default: 0 },
      targetRoles: { type: [String], default: [] },
      targetCompanies: { type: [String], default: [] },
      bio: { type: String, maxlength: 500 },
    },
    stats: {
      totalSessions: { type: Number, default: 0 },
      completedSessions: { type: Number, default: 0 },
      avgOverallScore: { type: Number, default: 0 },
      avgQuizScore: { type: Number, default: 0 },
      avgCodingScore: { type: Number, default: 0 },
      avgVideoScore: { type: Number, default: 0 },
      bestScore: { type: Number, default: 0 },
      streak: { type: Number, default: 0 },
      lastActive: Date,
      skillLevel: {
        type: String,
        enum: ["Beginner", "Developing", "Proficient", "Expert"],
        default: "Beginner",
      },
      globalRank: Number,
      weeklyRank: Number,
      xpPoints: { type: Number, default: 0 },
      badges: { type: [String], default: [] },
    },
    subscription: {
      plan: { type: String, enum: ["free", "pro", "enterprise"], default: "free" },
      startDate: Date,
      endDate: Date,
      sessionsUsedThisMonth: { type: Number, default: 0 },
    },
    preferences: {
      language: { type: String, enum: ["en", "ur"], default: "en" },
      theme: { type: String, enum: ["dark", "light"], default: "dark" },
      emailNotifications: { type: Boolean, default: true },
      weeklyReport: { type: Boolean, default: true },
      ttsEnabled: { type: Boolean, default: true },
      ttsVoice: { type: String, default: "default" },
      ttsSpeed: { type: Number, default: 1, min: 0.5, max: 2 },
    },
    refreshTokens: { type: [String], default: [], select: false },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = async function (password: string) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.toSafeJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshTokens;
  return obj;
};

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

export const User = mongoose.model<IUserDocument>("User", userSchema);
