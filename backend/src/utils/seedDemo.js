import User from "../models/User.js";
import Interview from "../models/Interview.js";
import { fallbackQuestions } from "../data/questionBank.js";

export async function seedDemoData() {
  const email = "demo@aiinterview.local";
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name: "Demo Candidate",
      email,
      passwordHash: await User.hashPassword("password123"),
      targetRole: "Software Engineer"
    });
  }

  const existing = await Interview.findOne({ user: user._id, title: "Demo Software Engineer Interview" });
  if (!existing) {
    await Interview.create({
      user: user._id,
      title: "Demo Software Engineer Interview",
      role: "Software Engineer",
      level: "junior",
      mode: "mixed",
      status: "created",
      questions: fallbackQuestions
    });
  }
}
