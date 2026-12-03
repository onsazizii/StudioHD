import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
import { isValidId } from "@/lib/id";
import { validateOptionInput } from "@/lib/option-input";

export async function PATCH(req, { params }) {
  if (!(await requireRole("administrateur"))) return json({ error: "Accès réservé à l’administration." }, 403);
  if (!isValidId(params.id)) return json({ error: "Identifiant d’option invalide." }, 400);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Une requête JSON valide est requise." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return json({ error: "Les modifications de l’option sont requises." }, 400);
  }

  await connectDB();
  const existing = await prisma.option.findUnique({ where: { id: params.id } });
  if (!existing) return json({ error: "Option introuvable." }, 404);
  if (typeof input.actif === "boolean" && Object.keys(input).length === 1) {
    return json(await prisma.option.update({
      where: { id: params.id },
      data: { actif: input.actif },
      include: {
        services: { select: { id: true, nom: true } },
        packs: { select: { id: true, nom: true } },
      },
    }));
  }

  const validation = validateOptionInput(input);
  if (validation.error) return json({ error: validation.error }, 400);
  const [serviceCount, packCount] = await Promise.all([
    prisma.service.count({ where: { id: { in: validation.value.serviceIds } } }),
    prisma.pack.count({ where: { id: { in: validation.value.packIds } } }),
  ]);
  if (serviceCount !== validation.value.serviceIds.length || packCount !== validation.value.packIds.length) {
    return json({ error: "Un ou plusieurs services ou formules sélectionnés sont introuvables." }, 400);
  }

  const { serviceIds, packIds, ...data } = validation.value;
  return json(await prisma.option.update({
    where: { id: params.id },
    data: {
      ...data,
      services: { set: serviceIds.map((id) => ({ id })) },
      packs: { set: packIds.map((id) => ({ id })) },
    },
    include: {
      services: { select: { id: true, nom: true } },
      packs: { select: { id: true, nom: true } },
    },
  }));
}
