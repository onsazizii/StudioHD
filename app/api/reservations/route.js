import { connectDB, prisma } from "@/lib/db";
import { calculateBookingPrice } from "@/lib/booking-pricing";
import { getSession, json } from "@/lib/auth";
import { BOOKING_HOURS } from "@/lib/booking-hours";
// client: consulterReservation(); admin sees all
export async function GET() {
  const s = await getSession(); if (!s) return json({ error: "Veuillez vous connecter." }, 401);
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
  const s = await getSession(); if (!s) return json({ error: "Veuillez vous connecter." }, 401);
  if (s.role !== "client") return json({ error: "Seuls les comptes clients peuvent réserver une séance." }, 403);
  await connectDB();
  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Une requête JSON valide est requise." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return json({ error: "Une demande de réservation valide est requise." }, 400);
  }

  const {
    requestType = "pack",
    dateSeance,
    heureSeance,
    typeReservation,
  } = input;
  const packId = typeof input.packId === "string" ? input.packId : "";
  const serviceId = typeof input.serviceId === "string" ? input.serviceId : "";
  const optionIds = input.optionIds ?? input.options ?? [];
  const description = typeof input.description === "string" ? input.description.trim() : "";
  if (!["pack", "service", "custom"].includes(requestType)) {
    return json({ error: "Choisissez une option de réservation valide." }, 400);
  }
  if (description.length > 2000) return json({ error: "La description ne doit pas dépasser 2 000 caractères." }, 400);
  if (requestType === "pack" && !packId) return json({ error: "Choisissez une formule." }, 400);
  if (requestType === "service" && !serviceId) return json({ error: "Choisissez un service." }, 400);
  if (requestType === "custom" && packId) return json({ error: "Une formule personnalisée ne peut pas inclure une formule existante." }, 400);
  if (requestType === "custom" && !serviceId && !description && (!Array.isArray(optionIds) || !optionIds.length)) {
    return json({ error: "Choisissez un service, ajoutez une option ou décrivez votre formule personnalisée." }, 400);
  }

  const pricing = await calculateBookingPrice({ packId, serviceId, optionIds });
  if (pricing.error) {
    const status = pricing.error === "Formule introuvable." || pricing.error === "Service introuvable." ? 404 : 400;
    return json({ error: pricing.error }, status);
  }
  const { pack, service } = pricing;
  const montantTotal = pricing.total;
  const optionsSnapshot = pricing.extras.map(({ id, name, price, source }) => ({ id, name, price, source }));
  const quoteRequired = Boolean(description);

  if (typeof heureSeance !== "string" || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(heureSeance)) {
    return json({ error: "Choisissez un horaire valide pour la séance." }, 400);
  }
  if (!BOOKING_HOURS.includes(heureSeance)) {
    return json({ error: "Choisissez un horaire disponible pour cette réservation." }, 400);
  }

  if (typeof dateSeance !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateSeance)) {
    return json({ error: "Une date valide est requise pour la séance." }, 400);
  }
  const requestedDate = new Date(`${dateSeance}T${heureSeance}:00.000Z`);
  if (Number.isNaN(requestedDate.getTime()) || requestedDate.toISOString().slice(0, 10) !== dateSeance) {
    return json({ error: "La date de la séance est invalide." }, 400);
  }
  if (requestedDate <= new Date()) {
    return json({ error: "La date et l’heure de la séance doivent être ultérieures à maintenant." }, 400);
  }

  const dayStart = new Date(`${dateSeance}T00:00:00.000Z`);
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const existingReservation = await tx.reservation.findFirst({
        where: {
          dateSeance: { gte: dayStart, lt: dayEnd },
          statutReservation: { not: "annulee" },
        },
        select: { id: true },
      });
      if (existingReservation) return { error: "Cette date vient d’être réservée. Choisissez-en une autre." };

      const reservation = await tx.reservation.create({
        data: {
          clientId: s.id,
          requestType,
          packId: pack?.id,
          serviceId: service?.id,
          dateSeance: requestedDate,
          typeReservation,
          description,
          montantTotal,
          optionsSnapshot,
          quoteRequired,
        },
      });
      return { reservation };
    }, { isolationLevel: "Serializable" });

    if (outcome.error) return json({ error: outcome.error }, 409);
    return json(outcome.reservation, 201);
  } catch (error) {
    if (error?.code === "P2034") return json({ error: "Cette date vient d’être réservée. Choisissez-en une autre." }, 409);
    throw error;
  }
}
