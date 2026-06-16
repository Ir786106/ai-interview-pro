import dotenv from "dotenv";
import { createApp } from "./app";
import { connectDB } from "./config/db";
import { connectRedis } from "./services/redis.service";

dotenv.config();

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  await connectRedis();

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`HireReady PK API running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
