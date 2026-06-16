import { Response, NextFunction } from "express";
import { startSessionSchema } from "@hireready/shared-utils";
import { Session } from "../models/Session.model";
import { Company } from "../models/Company.model";
import { User } from "../models/User.model";
import { AuthRequest } from "../middleware/auth.middleware";

export async function startSession(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = startSessionSchema.parse(req.body);
    const company = await Company.findById(data.companyId);
    if (!company) return res.status(404).json({ error: "Company not found" });

    const user = req.user!;
    if (user.subscription.plan === "free" && user.subscription.sessionsUsedThisMonth >= 3) {
      return res.status(403).json({ error: "Monthly session limit reached. Upgrade to Pro." });
    }

    const session = await Session.create({
      userId: user._id,
      companyId: company._id,
      position: data.position,
      level: data.level,
      status: "in-progress",
      currentStage: user.subscription.plan === "free" ? "quiz" : "aptitude",
      stages: {},
    });

    await User.findByIdAndUpdate(user._id, {
      $inc: { "stats.totalSessions": 1, "subscription.sessionsUsedThisMonth": 1 },
      "stats.lastActive": new Date(),
    });

    res.status(201).json({ session });
  } catch (err) {
    next(err);
  }
}

export async function getSession(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const session = await Session.findOne({
      _id: req.params.id,
      userId: req.user!._id,
    }).populate("companyId");
    if (!session) return res.status(404).json({ error: "Session not found" });
    res.json({ session });
  } catch (err) {
    next(err);
  }
}

export async function getHistory(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const sessions = await Session.find({ userId: req.user!._id })
      .populate("companyId", "name slug logo")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await Session.countDocuments({ userId: req.user!._id });
    res.json({ sessions, total, page, limit });
  } catch (err) {
    next(err);
  }
}

export async function advanceStage(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!session) return res.status(404).json({ error: "Session not found" });

    const stageOrder = ["aptitude", "quiz", "written", "video", "hr", "completed"];
    const idx = stageOrder.indexOf(session.currentStage);
    if (idx < stageOrder.length - 1) {
      session.currentStage = stageOrder[idx + 1] as typeof session.currentStage;
    }
    await session.save();
    res.json({ session });
  } catch (err) {
    next(err);
  }
}

export async function abandonSession(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const session = await Session.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!._id },
      { status: "abandoned" },
      { new: true }
    );
    if (!session) return res.status(404).json({ error: "Session not found" });
    res.json({ session });
  } catch (err) {
    next(err);
  }
}
