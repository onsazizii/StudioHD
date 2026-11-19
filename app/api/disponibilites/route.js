import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
export async function GET() {
  await connectDB();
  return json(await prisma.disponibilite.findMany({
    where: { disponible: true, date: { gte: new Date() } },
    orderBy: { date: "asc" },
  }));
}
export async function POST(req) {
  if (!(await requireRole("administrateur"))) return json({ error: "Forbidden" }, 403);
  const input = await req.json();
  await connectDB();
  return json(await prisma.disponibilite.create({
    data: {
      date: new Date(input.date),
      heureDebut: input.heureDebut,
      heureFin: input.heureFin,
      ...(typeof input.disponible === "boolean" ? { disponible: input.disponible } : {}),
    },
  }), 201);
}
