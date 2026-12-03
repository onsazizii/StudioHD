import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
import { validatePackInput } from "@/lib/pack-input";
import { isValidId } from "@/lib/id";

export async function PATCH(req, { params }) {
  if (!(await requireRole("administrateur"))) return json({ error: "Accès réservé à l’administration." }, 403);
  if (!isValidId(params.id)) return json({ error: "Identifiant de formule invalide." }, 400);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Une requête JSON valide est requise." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Les modifications de la formule sont requises." }, 400);
  await connectDB();
  const existing = await prisma.pack.findUnique({ where: { id: params.id } });
  if (!existing) return json({ error: "Formule introuvable." }, 404);
  let changes;
  if (typeof input.actif === "boolean" && Object.keys(input).length === 1) {
    changes = { actif: input.actif };
  } else {
    const validation = validatePackInput(input);
    if (validation.error) return json({ error: validation.error }, 400);
    changes = validation.value;
    delete changes.actif;
  }
  return json(await prisma.pack.update({ where: { id: params.id }, data: changes }));
}
