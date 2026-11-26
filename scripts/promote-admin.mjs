import { PrismaClient } from "@prisma/client";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const email = process.argv[2]?.trim().toLowerCase();
const prisma = new PrismaClient();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage: node scripts/promote-admin.mjs <existing-account-email>");
  process.exitCode = 1;
} else if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Configure it in .env.local.");
  process.exitCode = 1;
} else {
  try {
    const result = await prisma.user.updateMany({
      where: { email },
      data: { role: "administrateur" },
    });

    if (result.count === 0) {
      console.error(`No existing account was found for ${email}. Create an account first.`);
      process.exitCode = 1;
    } else {
      console.log(`Administrator access enabled for ${email}. Sign in again to access /admin.`);
    }
  } catch (error) {
    console.error("Could not enable administrator access:", error.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}
