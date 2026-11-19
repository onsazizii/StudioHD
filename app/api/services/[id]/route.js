import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
import { isValidObjectId } from "@/lib/object-id";

export async function PATCH(req, { params }) {
  if (!(await requireRole("administrateur"))) return json({ error: "Forbidden" }, 403);
  if (!isValidObjectId(params.id)) return json({ error: "Invalid service ID." }, 400);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "A valid JSON request is required." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Service changes are required." }, 400);

  if (typeof input.actif === "boolean" && Object.keys(input).length === 1) {
    await connectDB();
    const existing = await prisma.service.findUnique({ where: { id: params.id } });
    if (!existing) return json({ error: "Service not found." }, 404);
    return json(await prisma.service.update({ where: { id: params.id }, data: { actif: input.actif } }));
  }

  const nom = typeof input.nom === "string" ? input.nom.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const prixBase = input.prixBase === "" || input.prixBase === null ? Number.NaN : Number(input.prixBase);
  const duree = input.duree === "" || input.duree === null ? undefined : Number(input.duree);
  if (!nom || nom.length > 100 || description.length > 1000 || !Number.isFinite(prixBase) || prixBase < 0) {
    return json({ error: "Enter a valid name, description, and non-negative TND price." }, 400);
  }
  if (duree !== undefined && (!Number.isFinite(duree) || duree < 1 || duree > 1440)) {
    return json({ error: "Duration must be between 1 and 1,440 minutes." }, 400);
  }

  await connectDB();
  const existing = await prisma.service.findUnique({ where: { id: params.id } });
  if (!existing) return json({ error: "Service not found." }, 404);
  return json(await prisma.service.update({
    where: { id: params.id },
    data: { nom, description, prixBase, duree: duree === undefined ? null : duree },
  }));
}
