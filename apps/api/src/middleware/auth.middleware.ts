import { Request, Response, NextFunction } from "express";
import jwt, { SignOptions } from "jsonwebtoken";
import { User, IUserDocument } from "../models/User.model";

export interface AuthRequest extends Request {
  user?: IUserDocument;
}

interface TokenPayload {
  userId: string;
  type: "access" | "refresh";
}

export function signAccessToken(userId: string): string {
  return jwt.sign(
    { userId, type: "access" },
    process.env.JWT_SECRET!,
    { expiresIn: (process.env.JWT_ACCESS_EXPIRY || "15m") as SignOptions["expiresIn"] }
  );
}

export function signRefreshToken(userId: string): string {
  return jwt.sign(
    { userId, type: "refresh" },
    process.env.JWT_REFRESH_SECRET!,
    { expiresIn: (process.env.JWT_REFRESH_EXPIRY || "7d") as SignOptions["expiresIn"] }
  );
}

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload;
    if (decoded.type !== "access") {
      return res.status(401).json({ error: "Invalid token type" });
    }
    const user = await User.findById(decoded.userId).select("-password");
    if (!user) return res.status(401).json({ error: "User not found" });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function optionalAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return next();
  jwt.verify(token, process.env.JWT_SECRET!, async (err, decoded) => {
    if (err || !decoded) return next();
    const payload = decoded as TokenPayload;
    const user = await User.findById(payload.userId).select("-password");
    if (user) req.user = user;
    next();
  });
}
