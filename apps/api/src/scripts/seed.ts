import dotenv from "dotenv";
import { connectDB } from "../config/db";
import { seedCompanies } from "../seeds/companies.seed";

dotenv.config();

async function main() {
  await connectDB();
  const count = await seedCompanies();
  console.log(`Database seeded with ${count} companies`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
