import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    type: { type: String, enum: ["behavioral", "technical", "system-design", "mcq", "video", "audio"], default: "behavioral" },
    competency: { type: String, default: "Communication" },
    rubric: { type: String, default: "Clarity, structure, relevance, depth and impact." },
    options: [{ type: String }],
    correctAnswer: { type: String, default: "" },
    userAnswer: { type: String, default: "" },
    score: { type: Number, default: null },
    feedback: { type: String, default: "" },
    sampleAnswer: { type: String, default: "" },
    followUp: { type: String, default: "" },
    recordingType: { type: String, enum: ["none", "audio", "video", "text"], default: "text" },
    answeredAt: { type: Date }
  },
  { _id: true }
);

const interviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    role: { type: String, required: true },
    level: { type: String, enum: ["intern", "junior", "mid", "senior", "lead"], default: "junior" },
    mode: { type: String, enum: ["written", "audio", "video", "mcq", "mixed"], default: "mixed" },
    durationMinutes: { type: Number, default: 30 },
    jobDescription: { type: String, default: "" },
    status: { type: String, enum: ["created", "in-progress", "completed"], default: "created" },
    questions: [questionSchema],
    overallScore: { type: Number, default: null },
    strengths: [{ type: String }],
    improvements: [{ type: String }],
    recruiterNote: { type: String, default: "" }
  },
  { timestamps: true }
);

export default mongoose.model("Interview", interviewSchema);
