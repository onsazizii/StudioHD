import { connectDB, prisma } from "@/lib/db";
import { getSession, requireRole, json } from "@/lib/auth";
import { isValidId } from "@/lib/id";
import { validateOptionInput } from "@/lib/option-input";

export async function GET(req) {
  const session = await getSession();
  const search = new URL(req.url).searchParams;
  const serviceId = search.get("serviceId") || "";
  const packId = search.get("packId") || "";
  if ((serviceId && !isValidId(serviceId)) || (packId && !isValidId(packId))) {
    return json({ error: "Sélectionnez un service et une formule valides." }, 400);
  }

  await connectDB();
  const where = session?.role === "administrateur" ? {} : { actif: true };
  if (session?.role !== "administrateur" || serviceId || packId) {
    const applicable = [];
    if (serviceId) applicable.push({ services: { some: { id: serviceId } } });
    if (packId) applicable.push({ packs: { some: { id: packId } } });
    applicable.push({ services: { none: {} }, packs: { none: {} } });
    where.AND = [{ OR: applicable }];
  }

  return json(await prisma.option.findMany({
    where,
    include: {
      services: { select: { id: true, nom: true } },
      packs: { select: { id: true, nom: true } },
    },
    orderBy: { nom: "asc" },
  }));
}

export async function POST(req) {
  if (!(await requireRole("administrateur"))) return json({ error: "Accès réservé à l’administration." }, 403);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Une requête JSON valide est requise." }, 400);
  }

  const validation = validateOptionInput(input);
  if (validation.error) return json({ error: validation.error }, 400);

  await connectDB();
  const [serviceCount, packCount] = await Promise.all([
    prisma.service.count({ where: { id: { in: validation.value.serviceIds } } }),
    prisma.pack.count({ where: { id: { in: validation.value.packIds } } }),
  ]);
  if (serviceCount !== validation.value.serviceIds.length || packCount !== validation.value.packIds.length) {
    return json({ error: "Un ou plusieurs services ou formules sélectionnés sont introuvables." }, 400);
  }

  const { serviceIds, packIds, ...data } = validation.value;
  const option = await prisma.option.create({
    data: {
      ...data,
      services: { connect: serviceIds.map((id) => ({ id })) },
      packs: { connect: packIds.map((id) => ({ id })) },
    },
    include: {
      services: { select: { id: true, nom: true } },
      packs: { select: { id: true, nom: true } },
    },
  });
  return json(option, 201);
}
