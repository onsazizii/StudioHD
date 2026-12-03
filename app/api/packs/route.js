import { connectDB, prisma } from "@/lib/db";
import { getSession, requireRole, json } from "@/lib/auth";
import { validatePackInput } from "@/lib/pack-input";

export async function GET() {
  const session = await getSession();
  await connectDB();
  const filter = session?.role === "administrateur" ? {} : { actif: true };
  return json(await prisma.pack.findMany({ where: filter, orderBy: { nom: "asc" } }));
}

export async function POST(req) {
  if (!(await requireRole("administrateur"))) return json({ error: "Accès réservé à l’administration." }, 403);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Une requête JSON valide est requise." }, 400);
  }

  const validation = validatePackInput(input);
  if (validation.error) return json({ error: validation.error }, 400);

  await connectDB();
  const pack = await prisma.pack.create({ data: validation.value });
  return json(pack, 201);
}
