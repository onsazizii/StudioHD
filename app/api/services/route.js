import { connectDB, prisma } from "@/lib/db";
import { getSession, requireRole, json } from "@/lib/auth";

function validateService(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { error: "Service details are required." };
  const nom = typeof input.nom === "string" ? input.nom.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const prixBase = input.prixBase === "" || input.prixBase === null ? Number.NaN : Number(input.prixBase);
  const duree = input.duree === "" || input.duree === null || input.duree === undefined
    ? undefined
    : Number(input.duree);

  if (!nom || nom.length > 100) return { error: "Service name is required and must be 100 characters or fewer." };
  if (description.length > 1000) return { error: "Description must be 1,000 characters or fewer." };
  if (!Number.isFinite(prixBase) || prixBase < 0) return { error: "Enter a valid non-negative TND base price." };
  if (duree !== undefined && (!Number.isFinite(duree) || duree < 1 || duree > 1440)) {
    return { error: "Duration must be between 1 and 1,440 minutes." };
  }
  return { value: { nom, description, prixBase, ...(duree !== undefined ? { duree } : {}), actif: true } };
}

export async function GET() {
  const session = await getSession();
  await connectDB();
  const filter = session?.role === "administrateur" ? {} : { actif: true };
  return json(await prisma.service.findMany({ where: filter, orderBy: { nom: "asc" } }));
}

export async function POST(req) {
  if (!(await requireRole("administrateur"))) return json({ error: "Forbidden" }, 403);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "A valid JSON request is required." }, 400);
  }
  const validation = validateService(input);
  if (validation.error) return json({ error: validation.error }, 400);

  await connectDB();
  return json(await prisma.service.create({ data: validation.value }), 201);
}
