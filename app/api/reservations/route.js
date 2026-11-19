import { connectDB, prisma } from "@/lib/db";
import { calculatePackEstimate } from "@/lib/estimation";
import { getSession, json } from "@/lib/auth";
import { isValidObjectId } from "@/lib/object-id";
// client: consulterReservation(); admin sees all
export async function GET() {
  const s = await getSession(); if (!s) return json({ error: "Unauthorized" }, 401);
  await connectDB();
  const where = s.role === "administrateur" ? {} : { clientId: s.id };
  return json(await prisma.reservation.findMany({
    where,
    include: {
      pack: true,
      disponibilite: true,
      client: { select: { id: true, nom: true, prenom: true, email: true, telephone: true, role: true, dateCreation: true } },
    },
    orderBy: { dateReservation: "desc" },
  }));
}
// client: demanderReservation()
export async function POST(req) {
  const s = await getSession(); if (!s) return json({ error: "Unauthorized" }, 401);
  await connectDB();
  const { packId, disponibiliteId, dateSeance, typeReservation, description, options = [] } = await req.json();
  if (!packId || !Array.isArray(options)) return json({ error: "A pack and valid options are required" }, 400);

  if (!isValidObjectId(packId)) return json({ error: "Pack not found" }, 404);
  const pack = await prisma.pack.findFirst({ where: { id: packId, actif: true } });
  if (!pack) return json({ error: "Pack not found" }, 404);
  const estimate = calculatePackEstimate(pack, options);
  if (!estimate) return json({ error: "Invalid pack options" }, 400);

  let requestedDate = null;
  if (dateSeance) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateSeance)) return json({ error: "Invalid session date" }, 400);
    requestedDate = new Date(`${dateSeance}T00:00:00.000Z`);
    if (Number.isNaN(requestedDate.getTime()) || requestedDate.toISOString().slice(0, 10) !== dateSeance) {
      return json({ error: "Invalid session date" }, 400);
    }
    if (dateSeance < new Date().toISOString().slice(0, 10)) {
      return json({ error: "Session date must be in the future" }, 400);
    }
  }

  let dispo = null;
  if (disponibiliteId) {
    if (!isValidObjectId(disponibiliteId)) return json({ error: "Slot not available" }, 409);
    dispo = await prisma.disponibilite.findFirst({ where: { id: disponibiliteId, disponible: true } });
    if (!dispo) return json({ error: "Slot not available" }, 409);
    const slotDate = new Date(dispo.date).toISOString().slice(0, 10);
    if (requestedDate && slotDate !== dateSeance) return json({ error: "Selected time does not match the session date" }, 400);
    requestedDate = new Date(dispo.date);
  }
  if (!requestedDate) return json({ error: "A session date is required" }, 400);

  if (dispo) {
    const claimedSlot = await prisma.disponibilite.updateMany({
      where: { id: dispo.id, disponible: true },
      data: { disponible: false },
    });
    if (!claimedSlot.count) return json({ error: "Slot not available" }, 409);
  }

  try {
    const reservation = await prisma.reservation.create({
      data: {
        clientId: s.id,
        packId: pack.id,
        disponibiliteId: dispo?.id,
        dateSeance: requestedDate,
        typeReservation,
        description,
        montantTotal: estimate.total,
      },
    });
    return json(reservation, 201);
  } catch (error) {
    if (dispo) {
      await prisma.disponibilite.updateMany({ where: { id: dispo.id }, data: { disponible: true } });
    }
    throw error;
  }
}
