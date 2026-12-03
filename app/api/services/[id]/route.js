import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
import { isValidId } from "@/lib/id";

export async function PATCH(req, { params }) {
  if (!(await requireRole("administrateur"))) return json({ error: "Accès réservé à l’administration." }, 403);
  if (!isValidId(params.id)) return json({ error: "Identifiant de service invalide." }, 400);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Une requête JSON valide est requise." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Les modifications du service sont requises." }, 400);

  if (typeof input.actif === "boolean" && Object.keys(input).length === 1) {
    await connectDB();
    const existing = await prisma.service.findUnique({ where: { id: params.id } });
    if (!existing) return json({ error: "Service introuvable." }, 404);
    return json(await prisma.service.update({ where: { id: params.id }, data: { actif: input.actif } }));
  }

  const nom = typeof input.nom === "string" ? input.nom.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const prixBase = input.prixBase === "" || input.prixBase === null ? Number.NaN : Number(input.prixBase);
  const duree = input.duree === "" || input.duree === null ? undefined : Number(input.duree);
  if (!nom || nom.length > 100 || description.length > 1000 || !Number.isFinite(prixBase) || prixBase < 0) {
    return json({ error: "Saisissez un nom, une description et un prix en TND valides (positifs ou nuls)." }, 400);
  }
  if (duree !== undefined && (!Number.isFinite(duree) || duree < 1 || duree > 1440)) {
    return json({ error: "La durée doit être comprise entre 1 et 1 440 minutes." }, 400);
  }

  await connectDB();
  const existing = await prisma.service.findUnique({ where: { id: params.id } });
  if (!existing) return json({ error: "Service introuvable." }, 404);
  return json(await prisma.service.update({
    where: { id: params.id },
    data: { nom, description, prixBase, duree: duree === undefined ? null : duree },
  }));
}
