import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
export async function GET() {
  await connectDB();
  const now = new Date();
  const firstDay = new Date(now);
  firstDay.setUTCHours(0, 0, 0, 0);
  const slots = await prisma.disponibilite.findMany({
    where: { date: { gte: firstDay } },
    orderBy: { date: "asc" },
  });
  const slotsByDate = new Map();
  for (const slot of slots) {
    const date = slot.date.toISOString().slice(0, 10);
    const dateSlots = slotsByDate.get(date) || [];
    dateSlots.push(slot);
    slotsByDate.set(date, dateSlots);
  }

  return json({
    slots: slots.filter((slot) => slot.disponible && slot.date >= now),
    unavailableDates: [...slotsByDate]
      .filter(([, dateSlots]) => dateSlots.every((slot) => !slot.disponible))
      .map(([date]) => date),
  });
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
