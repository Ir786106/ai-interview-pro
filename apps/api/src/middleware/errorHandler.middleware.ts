import { Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AuthRequest } from "./auth.middleware";

export function errorHandler(err: Error, _req: AuthRequest, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: err.errors[0]?.message || "Validation error" });
  }
  console.error(err);
  const status = (err as { status?: number }).status || 500;
  res.status(status).json({
    error: err.message || "Internal server error",
  });
}
