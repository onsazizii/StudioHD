import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
import { isValidObjectId } from "@/lib/object-id";

export async function PATCH(req, { params }) {
  if (!(await requireRole("administrateur"))) return json({ error: "Forbidden" }, 403);
  if (!isValidObjectId(params.id)) return json({ error: "Invalid rule ID." }, 400);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "A valid JSON request is required." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Rule changes are required." }, 400);

  await connectDB();
  const existing = await prisma.regleTarifaire.findUnique({ where: { id: params.id } });
  if (!existing) return json({ error: "Rule not found." }, 404);
  if (typeof input.actif === "boolean" && Object.keys(input).length === 1) {
    return json(await prisma.regleTarifaire.update({
      where: { id: params.id },
      data: { actif: input.actif },
      include: { service: { select: { id: true, nom: true } } },
    }));
  }

  const validation = validateRule(input);
  if (validation.error) return json({ error: validation.error }, 400);
  if (!input.service || !isValidObjectId(input.service)) return json({ error: "Choose a valid service." }, 400);
  const service = await prisma.service.findUnique({ where: { id: input.service }, select: { id: true } });
  if (!service) return json({ error: "Service not found." }, 404);
  const rule = await prisma.regleTarifaire.update({
    where: { id: params.id },
    data: { ...validation.value, serviceId: service.id },
    include: { service: { select: { id: true, nom: true } } },
  });
  return json(rule);
}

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
