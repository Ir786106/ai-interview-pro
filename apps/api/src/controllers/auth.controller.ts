import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { registerSchema, loginSchema, refreshTokenSchema, forgotPasswordSchema, verifyOtpSchema, resetPasswordSchema } from "@hireready/shared-utils";
import { User } from "../models/User.model";
import { AuthRequest, signAccessToken, signRefreshToken } from "../middleware/auth.middleware";

export async function register(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = registerSchema.parse(req.body);
    const exists = await User.findOne({ email: data.email.toLowerCase() });
    if (exists) return res.status(409).json({ error: "Email already registered" });

    const user = await User.create({
      name: data.name,
      email: data.email.toLowerCase(),
      password: data.password,
      profile: { university: data.university, skills: [], targetRoles: [], targetCompanies: [] },
    });

    const accessToken = signAccessToken(user._id.toString());
    const refreshToken = signRefreshToken(user._id.toString());
    user.refreshTokens = [refreshToken];
    await user.save();

    res.status(201).json({
      user: user.toSafeJSON(),
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email.toLowerCase() }).select("+password +refreshTokens");
    if (!user || !(await user.comparePassword(data.password))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const accessToken = signAccessToken(user._id.toString());
    const refreshToken = signRefreshToken(user._id.toString());
    user.refreshTokens = [...(user.refreshTokens || []).slice(-4), refreshToken];
    await user.save();

    res.json({
      user: user.toSafeJSON(),
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = refreshTokenSchema.parse(req.body);
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as {
      userId: string;
      type: string;
    };
    if (decoded.type !== "refresh") return res.status(401).json({ error: "Invalid token type" });

    const user = await User.findById(decoded.userId).select("+refreshTokens");
    if (!user || !user.refreshTokens?.includes(refreshToken)) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    const accessToken = signAccessToken(user._id.toString());
    res.json({ accessToken });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.body;
    if (req.user && refreshToken) {
      const user = await User.findById(req.user._id).select("+refreshTokens");
      if (user) {
        user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
        await user.save();
      }
    }
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    next(err);
  }
}

export async function me(req: AuthRequest, res: Response) {
  res.json({ user: req.user?.toSafeJSON() });
}

// Simple in-memory OTP storage (in production, use Redis)
const otpStore = new Map<string, { otp: string; expiresAt: number }>();

export async function forgotPassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Don't reveal if email exists for security
      return res.json({ message: "If the email exists, an OTP has been sent" });
    }

    // Generate 6-digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    // Store OTP (in production, use Redis and send email)
    otpStore.set(email.toLowerCase(), { otp, expiresAt });

    console.log(`OTP for ${email}: ${otp}`); // In production, send via email

    res.json({ message: "OTP sent to your email" });
  } catch (err) {
    next(err);
  }
}

export async function verifyOtp(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { email, otp } = verifyOtpSchema.parse(req.body);
    const stored = otpStore.get(email.toLowerCase());

    if (!stored || stored.otp !== otp || stored.expiresAt < Date.now()) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    res.json({ message: "OTP verified successfully" });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { email, otp, newPassword } = resetPasswordSchema.parse(req.body);
    const stored = otpStore.get(email.toLowerCase());

    if (!stored || stored.otp !== otp || stored.expiresAt < Date.now()) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ error: "User not found" });

    user.password = newPassword;
    await user.save();

    // Clear OTP
    otpStore.delete(email.toLowerCase());

    res.json({ message: "Password reset successfully" });
  } catch (err) {
    next(err);
  }
}
