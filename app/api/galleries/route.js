import { connectDB, prisma } from "@/lib/db";
import { getSession, requireRole, json } from "@/lib/auth";
import { isAllowedGalleryPhotoUrl } from "@/lib/gallery-photo";
import { isValidId, newId } from "@/lib/id";

function withPhotoUrls(gallery) {
  const { photosJson, images = [], ...details } = gallery;
  const legacyPhotos = Array.isArray(photosJson) ? photosJson : [];
  const storedPhotos = images.map((photo) => ({
    id: photo.id,
    nom: photo.nom,
    mimeType: photo.mimeType,
    dateAjout: photo.dateCreation,
    url: `/api/gallery-photos/${gallery.reservationId}/${photo.filename}`,
  }));
  return { ...details, photos: [...legacyPhotos, ...storedPhotos] };
}

const photoMetadata = {
  select: { id: true, nom: true, filename: true, mimeType: true, dateCreation: true },
  orderBy: { dateCreation: "desc" },
};

// client: consulterGalerie() -> only galleries of own reservations
export async function GET() {
  const s = await getSession(); if (!s) return json({ error: "Veuillez vous connecter." }, 401);
  await connectDB();
  if (s.role === "administrateur") {
    const galleries = await prisma.galerie.findMany({
      include: {
        images: photoMetadata,
        reservation: {
          include: {
            client: { select: { id: true, nom: true, prenom: true, email: true, telephone: true } },
            pack: { select: { id: true, nom: true } },
          },
        },
      },
      orderBy: { dateCreation: "desc" },
    });
    return json(galleries.map(withPhotoUrls));
  }
  const reservations = await prisma.reservation.findMany({ where: { clientId: s.id }, select: { id: true } });
  const galleries = await prisma.galerie.findMany({
    where: { reservationId: { in: reservations.map((item) => item.id) }, privee: false },
    include: {
      images: photoMetadata,
      reservation: { select: { dateSeance: true, typeReservation: true } },
    },
  });
  return json(galleries.map(withPhotoUrls));
}
// Admin gallery photos are image paths under /uploads or existing HTTP(S) links.
export async function POST(req) {
  if (!(await requireRole("administrateur"))) return json({ error: "Accès réservé à l’administration." }, 403);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Une requête JSON valide est requise." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Les informations de la galerie sont requises." }, 400);
  const titre = typeof input.titre === "string" ? input.titre.trim() : "";
  if (!input.reservation || !titre || titre.length > 150) {
    return json({ error: "Une réservation et un titre sont requis." }, 400);
  }
  if (!isValidId(input.reservation)) return json({ error: "Choisissez une réservation valide." }, 400);
  const photos = input.photos === undefined ? [] : input.photos;
  if (!Array.isArray(photos) || photos.length > 100) {
    return json({ error: "Une galerie peut contenir au maximum 100 photos." }, 400);
  }
  const cleanPhotos = photos.map((photo) => {
    const nom = typeof photo?.nom === "string" ? photo.nom.trim() : "";
    const url = typeof photo?.url === "string" ? photo.url.trim() : "";
    if (!nom || nom.length > 150 || !url || url.length > 2000) return null;
    if (!isAllowedGalleryPhotoUrl(url)) return null;
    return {
      id: isValidId(photo?._id) ? photo._id : newId(),
      nom,
      url,
      dateAjout: photo?.dateAjout && !Number.isNaN(new Date(photo.dateAjout).getTime())
        ? new Date(photo.dateAjout)
        : new Date(),
    };
  });
  if (cleanPhotos.some((photo) => photo === null)) {
    return json({ error: "Chaque photo doit avoir un nom et une URL d’image valide." }, 400);
  }

  await connectDB();
  const reservation = await prisma.reservation.findUnique({ where: { id: input.reservation } });
  if (!reservation) return json({ error: "Réservation introuvable." }, 404);
  const existing = await prisma.galerie.findUnique({ where: { reservationId: reservation.id } });
  if (existing) return json({ error: "Cette réservation possède déjà une galerie." }, 409);

  const gallery = await prisma.galerie.create({
    data: { reservationId: reservation.id, titre, privee: input.privee !== false, photosJson: cleanPhotos },
  });
  return json(withPhotoUrls({ ...gallery, images: [] }), 201);
}
