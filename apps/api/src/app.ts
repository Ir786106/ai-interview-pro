import express, { Express } from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import mongoSanitize from "express-mongo-sanitize";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes";
import companiesRoutes from "./routes/companies.routes";
import sessionsRoutes from "./routes/sessions.routes";
import quizRoutes from "./routes/quiz.routes";
import aptitudeRoutes from "./routes/aptitude.routes";
import writtenRoutes from "./routes/written.routes";
import videoRoutes from "./routes/video.routes";
import { errorHandler } from "./middleware/errorHandler.middleware";
import { isGeminiConfigured } from "./services/ai/gemini.service";
import { getAIProviderStatus } from "./services/ai/ai.service";

dotenv.config();

export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: [process.env.FRONTEND_URL || "http://localhost:3000", "http://localhost:5173"],
      credentials: true,
    })
  );
  app.use(morgan("dev"));
  app.use(express.json({ limit: "2mb" }));
  app.use(mongoSanitize());

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: { error: "Too many requests, please try again later" },
  });
  app.use("/api", limiter);

  const aiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    message: { error: "AI rate limit exceeded" },
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "hireready-pk-api",
      aiProviders: getAIProviderStatus(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/companies", companiesRoutes);
  app.use("/api/sessions", sessionsRoutes);
  app.use("/api/quiz", aiLimiter, quizRoutes);
  app.use("/api/aptitude", aiLimiter, aptitudeRoutes);
  app.use("/api/written", aiLimiter, writtenRoutes);
  app.use("/api/video", aiLimiter, videoRoutes);

  app.use(errorHandler);

  return app;
}
