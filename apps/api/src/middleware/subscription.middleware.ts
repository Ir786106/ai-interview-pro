import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";

export function requirePro(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) return res.status(401).json({ error: "Authentication required" });
  if (req.user.subscription.plan === "free") {
    return res.status(403).json({
      error: "Pro subscription required",
      upgradeUrl: "/subscription/upgrade",
    });
  }
  next();
}
