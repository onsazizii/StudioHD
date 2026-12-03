import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
import { isValidId } from "@/lib/id";

export async function PATCH(req, { params }) {
  if (!(await requireRole("administrateur"))) return json({ error: "Accès réservé à l’administration." }, 403);
  if (!isValidId(params.id)) return json({ error: "Identifiant de règle invalide." }, 400);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Une requête JSON valide est requise." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Les modifications de la règle sont requises." }, 400);

  await connectDB();
  const existing = await prisma.regleTarifaire.findUnique({ where: { id: params.id } });
  if (!existing) return json({ error: "Règle introuvable." }, 404);
  if (typeof input.actif === "boolean" && Object.keys(input).length === 1) {
    return json(await prisma.regleTarifaire.update({
      where: { id: params.id },
      data: { actif: input.actif },
      include: { service: { select: { id: true, nom: true } } },
    }));
  }

  const validation = validateRule(input);
  if (validation.error) return json({ error: validation.error }, 400);
  if (!input.service || !isValidId(input.service)) return json({ error: "Choisissez un service valide." }, 400);
  const service = await prisma.service.findUnique({ where: { id: input.service }, select: { id: true } });
  if (!service) return json({ error: "Service introuvable." }, 404);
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
  if (!nom || nom.length > 100) return { error: "Le nom de la règle est obligatoire et ne doit pas dépasser 100 caractères." };
  if (!["montant", "pourcentage"].includes(input?.type)) return { error: "Choisissez une règle de montant ou de pourcentage." };
  if (!Number.isFinite(valeur) || valeur < 0 || (input.type === "pourcentage" && valeur > 100)) {
    return { error: "Saisissez une valeur positive ou nulle ; le pourcentage ne peut pas dépasser 100." };
  }
  return { value: { nom, type: input.type, valeur } };
}
