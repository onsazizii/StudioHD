import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const email = process.argv[2]?.trim().toLowerCase();
const prisma = new PrismaClient();

function promptSecret(label) {
  const input = process.stdin;
  if (!input.isTTY || typeof input.setRawMode !== "function") {
    throw new Error("Run this command in an interactive terminal.");
  }

  return new Promise((resolve, reject) => {
    let value = "";
    const wasRaw = input.isRaw;
    const finish = (error) => {
      input.removeListener("data", onData);
      input.setRawMode(wasRaw);
      input.pause();
      process.stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    };
    const onData = (chunk) => {
      for (const character of chunk.toString("utf8")) {
        if (character === "\u0003") return finish(new Error("Password reset cancelled."));
        if (character === "\r" || character === "\n") return finish();
        if (character === "\u007f" || character === "\b") {
          if (value.length) {
            value = value.slice(0, -1);
            process.stdout.write("\b \b");
          }
          continue;
        }
        if (character >= " ") {
          value += character;
          process.stdout.write("*");
        }
      }
    };

    process.stdout.write(label);
    input.setRawMode(true);
    input.resume();
    input.on("data", onData);
  });
}

async function resetPassword() {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Usage: npm run user:reset-password -- <account-email>");
  }
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing. Configure it in .env.local.");
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, role: true },
  });
  if (!user) throw new Error(`No account was found for ${email}.`);

  const password = await promptSecret("New password (at least 8 characters): ");
  if (password.length < 8) throw new Error("Password must be at least 8 characters.");
  const confirmation = await promptSecret("Confirm new password: ");
  if (password !== confirmation) throw new Error("Passwords do not match.");

  const motDePasse = await bcrypt.hash(password, 10);
  await prisma.user.update({ where: { id: user.id }, data: { motDePasse } });
  console.log(`Password reset for ${user.email}. Account role remains "${user.role}".`);
}

try {
  await resetPassword();
} catch (error) {
  console.error("Could not reset password:", error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
