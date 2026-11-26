import { connectDB, prisma } from "@/lib/db";
import { calculatePackEstimate } from "@/lib/estimation";
import { getSession, json } from "@/lib/auth";
import { isValidId } from "@/lib/id";
// client: consulterReservation(); admin sees all
export async function GET() {
  const s = await getSession(); if (!s) return json({ error: "Unauthorized" }, 401);
  await connectDB();
  const where = s.role === "administrateur" ? {} : { clientId: s.id };
  return json(await prisma.reservation.findMany({
    where,
    include: {
      pack: true,
      service: true,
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
  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "A valid JSON request is required." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return json({ error: "A valid reservation request is required." }, 400);
  }

  const {
    requestType = "pack",
    packId,
    serviceId,
    disponibiliteId,
    dateSeance,
    typeReservation,
    options = [],
  } = input;
  const description = typeof input.description === "string" ? input.description.trim() : "";
  if (!["pack", "service", "custom"].includes(requestType)) {
    return json({ error: "Choose a valid booking option." }, 400);
  }
  if (description.length > 2000) return json({ error: "Session details must be 2,000 characters or fewer." }, 400);

  let pack = null;
  let service = null;
  let montantTotal;
  if (requestType === "pack") {
    if (!packId || !Array.isArray(options)) return json({ error: "Choose a pack and valid extras." }, 400);
    if (!isValidId(packId)) return json({ error: "Pack not found." }, 404);
    pack = await prisma.pack.findFirst({ where: { id: packId, actif: true } });
    if (!pack) return json({ error: "Pack not found." }, 404);
    const estimate = calculatePackEstimate(pack, options);
    if (!estimate) return json({ error: "Invalid pack options." }, 400);
    montantTotal = estimate.total;
  } else {
    if (!isValidId(serviceId)) return json({ error: "Choose a valid service." }, 400);
    if (requestType === "custom" && !description) {
      return json({ error: "Describe your custom session preferences." }, 400);
    }
    service = await prisma.service.findFirst({ where: { id: serviceId, actif: true } });
    if (!service) return json({ error: "Service not found." }, 404);
    montantTotal = Number(service.prixBase);
    if (!Number.isFinite(montantTotal) || montantTotal < 0) {
      return json({ error: "This service does not have a valid base price." }, 500);
    }
  }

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
    if (!isValidId(disponibiliteId)) return json({ error: "Slot not available" }, 409);
    dispo = await prisma.disponibilite.findFirst({ where: { id: disponibiliteId, disponible: true } });
    if (!dispo) return json({ error: "Slot not available" }, 409);
    const slotDate = new Date(dispo.date).toISOString().slice(0, 10);
    if (requestedDate && slotDate !== dateSeance) return json({ error: "Selected time does not match the session date" }, 400);
    requestedDate = new Date(dispo.date);
  }
  if (!requestedDate) return json({ error: "A session date is required" }, 400);

  if (!disponibiliteId) {
    const dayStart = new Date(`${dateSeance}T00:00:00.000Z`);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    const dateSlots = await prisma.disponibilite.findMany({
      where: { date: { gte: dayStart, lt: dayEnd } },
      select: { disponible: true },
    });
    if (dateSlots.length && dateSlots.every((slot) => !slot.disponible)) {
      return json({ error: "That date is fully booked. Choose another date." }, 409);
    }
  }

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
        requestType,
        packId: pack?.id,
        serviceId: service?.id,
        disponibiliteId: dispo?.id,
        dateSeance: requestedDate,
        typeReservation,
        description,
        montantTotal,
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
