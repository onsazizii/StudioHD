import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const prisma = new PrismaClient();

const packs = [
  {
    nom: "Wedding Story",
    description: "Four hours of relaxed wedding coverage, with 40 carefully edited photographs.",
    prix: 450,
    actif: true,
    options: [
      { nom: "Extra hour of coverage", prixSupplementaire: 80 },
      { nom: "Printed keepsake album", prixSupplementaire: 120 },
    ],
  },
  {
    nom: "Little Moments",
    description: "A one-hour baby or family session, with 15 carefully edited photographs.",
    prix: 150,
    actif: true,
    options: [
      { nom: "Five extra edited photographs", prixSupplementaire: 40 },
      { nom: "Printed mini album", prixSupplementaire: 65 },
    ],
  },
  {
    nom: "The Celebration",
    description: "Two hours of event coverage, with 25 carefully edited photographs.",
    prix: 250,
    actif: true,
    options: [
      { nom: "Extra hour of coverage", prixSupplementaire: 75 },
      { nom: "Twenty extra edited photographs", prixSupplementaire: 90 },
    ],
  },
];

async function seedPacks() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Add it to .env.local before seeding packs.");
  }

  let created = 0;
  const existing = [];

  for (const pack of packs) {
    const alreadyExists = await prisma.pack.findFirst({ where: { nom: pack.nom }, select: { id: true } });
    if (alreadyExists) {
      existing.push(pack.nom);
      continue;
    }

    await prisma.pack.create({
      data: {
        ...pack,
        options: pack.options.map((option) => ({ id: randomBytes(12).toString("hex"), ...option })),
      },
    });
    created += 1;
    console.log(`Created: ${pack.nom}`);
  }

  console.log(`Pack seeding complete: ${created} created, ${existing.length} already existed.`);
  if (existing.length) console.log(`Kept existing packs unchanged: ${existing.join(", ")}`);
}

try {
  await seedPacks();
} catch (error) {
  console.error("Pack seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
