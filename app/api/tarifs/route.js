import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
import { isValidObjectId } from "@/lib/object-id";

function validateRule(input) {
  const nom = typeof input?.nom === "string" ? input.nom.trim() : "";
  const valeur = input?.valeur === "" || input?.valeur === null ? Number.NaN : Number(input?.valeur);
  if (!nom || nom.length > 100) return { error: "Rule name is required and must be 100 characters or fewer." };
  if (!["montant", "pourcentage"].includes(input?.type)) return { error: "Choose an amount or percentage rule." };
  if (!Number.isFinite(valeur) || valeur < 0 || (input.type === "pourcentage" && valeur > 100)) {
    return { error: "Enter a valid non-negative value; percentages cannot exceed 100." };
  }
  return { value: { nom, type: input.type, valeur } };
}

export async function GET() {
  if (!(await requireRole("administrateur"))) return json({ error: "Forbidden" }, 403);
  await connectDB();
  return json(await prisma.regleTarifaire.findMany({
    include: { service: { select: { id: true, nom: true } } },
    orderBy: { nom: "asc" },
  }));
}

export async function POST(req) {
  if (!(await requireRole("administrateur"))) return json({ error: "Forbidden" }, 403);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "A valid JSON request is required." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Rule details are required." }, 400);
  if (!input.service) return json({ error: "Choose a service for this rule." }, 400);
  if (!isValidObjectId(input.service)) return json({ error: "Choose a valid service." }, 400);
  const validation = validateRule(input);
  if (validation.error) return json({ error: validation.error }, 400);

  await connectDB();
  const service = await prisma.service.findUnique({ where: { id: input.service }, select: { id: true } });
  if (!service) return json({ error: "Service not found." }, 404);
  const rule = await prisma.regleTarifaire.create({
    data: { ...validation.value, serviceId: service.id, actif: true },
    include: { service: { select: { id: true, nom: true } } },
  });
  return json(rule, 201);
}
