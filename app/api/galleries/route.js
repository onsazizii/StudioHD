import { connectDB, prisma } from "@/lib/db";
import { getSession, requireRole, json } from "@/lib/auth";
import { isAllowedGalleryPhotoUrl } from "@/lib/gallery-photo";
import { isValidObjectId, newObjectId } from "@/lib/object-id";
// client: consulterGalerie() -> only galleries of own reservations
export async function GET() {
  const s = await getSession(); if (!s) return json({ error: "Unauthorized" }, 401);
  await connectDB();
  if (s.role === "administrateur") {
    return json(await prisma.galerie.findMany({
      include: {
        reservation: {
          include: {
            client: { select: { id: true, nom: true, prenom: true, email: true, telephone: true } },
            pack: { select: { id: true, nom: true } },
          },
        },
      },
      orderBy: { dateCreation: "desc" },
    }));
  }
  const reservations = await prisma.reservation.findMany({ where: { clientId: s.id }, select: { id: true } });
  return json(await prisma.galerie.findMany({
    where: { reservationId: { in: reservations.map((item) => item.id) }, privee: false },
  }));
}
// Admin gallery photos are image paths under /uploads or existing HTTP(S) links.
export async function POST(req) {
  if (!(await requireRole("administrateur"))) return json({ error: "Forbidden" }, 403);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "A valid JSON request is required." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Gallery details are required." }, 400);
  const titre = typeof input.titre === "string" ? input.titre.trim() : "";
  const photos = Array.isArray(input.photos) ? input.photos : null;
  if (!input.reservation || !titre || titre.length > 150 || !photos || photos.length > 100) {
    return json({ error: "A reservation, title, and up to 100 photos are required." }, 400);
  }
  if (!isValidObjectId(input.reservation)) return json({ error: "Choose a valid reservation." }, 400);
  const cleanPhotos = photos.map((photo) => {
    const nom = typeof photo?.nom === "string" ? photo.nom.trim() : "";
    const url = typeof photo?.url === "string" ? photo.url.trim() : "";
    if (!nom || nom.length > 150 || !url || url.length > 2000) return null;
    if (!isAllowedGalleryPhotoUrl(url)) return null;
    return {
      id: isValidObjectId(photo?._id) ? photo._id : newObjectId(),
      nom,
      url,
      dateAjout: photo?.dateAjout && !Number.isNaN(new Date(photo.dateAjout).getTime())
        ? new Date(photo.dateAjout)
        : new Date(),
    };
  });
  if (cleanPhotos.some((photo) => photo === null)) {
    return json({ error: "Each photo needs a name and a valid image URL." }, 400);
  }

  await connectDB();
  const reservation = await prisma.reservation.findUnique({ where: { id: input.reservation } });
  if (!reservation) return json({ error: "Reservation not found." }, 404);
  const existing = await prisma.galerie.findUnique({ where: { reservationId: reservation.id } });
  if (existing) return json({ error: "This reservation already has a gallery." }, 409);

  const gallery = await prisma.galerie.create({
    data: { reservationId: reservation.id, titre, privee: input.privee !== false, photos: cleanPhotos },
  });
  return json(gallery, 201);
}
