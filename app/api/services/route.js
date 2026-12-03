import { connectDB, prisma } from "@/lib/db";
import { getSession, requireRole, json } from "@/lib/auth";

function validateService(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { error: "Les informations du service sont requises." };
  const nom = typeof input.nom === "string" ? input.nom.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const prixBase = input.prixBase === "" || input.prixBase === null ? Number.NaN : Number(input.prixBase);
  const duree = input.duree === "" || input.duree === null || input.duree === undefined
    ? undefined
    : Number(input.duree);

  if (!nom || nom.length > 100) return { error: "Le nom du service est obligatoire et ne doit pas dépasser 100 caractères." };
  if (description.length > 1000) return { error: "La description ne doit pas dépasser 1 000 caractères." };
  if (!Number.isFinite(prixBase) || prixBase < 0) return { error: "Saisissez un prix de base valide, positif ou nul, en TND." };
  if (duree !== undefined && (!Number.isFinite(duree) || duree < 1 || duree > 1440)) {
    return { error: "La durée doit être comprise entre 1 et 1 440 minutes." };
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
  if (!(await requireRole("administrateur"))) return json({ error: "Accès réservé à l’administration." }, 403);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Une requête JSON valide est requise." }, 400);
  }
  const validation = validateService(input);
  if (validation.error) return json({ error: validation.error }, 400);

  await connectDB();
  return json(await prisma.service.create({ data: validation.value }), 201);
}
