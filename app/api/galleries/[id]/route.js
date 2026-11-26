import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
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

export async function PATCH(req, { params }) {
  if (!(await requireRole("administrateur"))) return json({ error: "Forbidden" }, 403);
  if (!isValidId(params.id)) return json({ error: "Invalid gallery ID." }, 400);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "A valid JSON request is required." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Gallery changes are required." }, 400);

  const update = {};
  if (typeof input.titre === "string") {
    const titre = input.titre.trim();
    if (!titre || titre.length > 150) return json({ error: "Gallery title is required and must be 150 characters or fewer." }, 400);
    update.titre = titre;
  }
  if (typeof input.privee === "boolean") update.privee = input.privee;
  let retainedPhotoIds;
  if (Array.isArray(input.photos)) {
    if (input.photos.length > 100) return json({ error: "A gallery can contain at most 100 photos." }, 400);
    const photos = input.photos.map((photo) => {
      const nom = typeof photo?.nom === "string" ? photo.nom.trim() : "";
      const url = typeof photo?.url === "string" ? photo.url.trim() : "";
      if (!nom || nom.length > 150 || !url || url.length > 2000 || !isAllowedGalleryPhotoUrl(url)) return null;
      return {
        id: isValidId(photo?._id) ? photo._id : newId(),
        nom,
        url,
        dateAjout: photo?.dateAjout && !Number.isNaN(new Date(photo.dateAjout).getTime())
          ? new Date(photo.dateAjout)
          : new Date(),
      };
    });
    if (photos.some((photo) => photo === null)) return json({ error: "Each photo needs a name and a valid image URL." }, 400);
    update.photosJson = photos;
  }
  if (!Object.keys(update).length) return json({ error: "No valid gallery changes were provided." }, 400);

  await connectDB();
  const existing = await prisma.galerie.findUnique({
    where: { id: params.id },
    include: { images: { select: { id: true } } },
  });
  if (!existing) return json({ error: "Gallery not found." }, 404);
  if (Array.isArray(input.photos)) {
    const imageIds = new Set(existing.images.map((photo) => photo.id));
    const photos = update.photosJson;
    retainedPhotoIds = photos.filter((photo) => imageIds.has(photo.id)).map((photo) => photo.id);
    update.photosJson = photos.filter((photo) => !imageIds.has(photo.id));
  }
  const gallery = await prisma.$transaction(async (tx) => {
    if (retainedPhotoIds) {
      await tx.photo.deleteMany({
        where: retainedPhotoIds.length
          ? { galerieId: existing.id, id: { notIn: retainedPhotoIds } }
          : { galerieId: existing.id },
      });
    }
    return tx.galerie.update({
      where: { id: params.id },
      data: update,
      include: { images: photoMetadata },
    });
  });
  return json(withPhotoUrls(gallery));
}

export async function DELETE(req, { params }) {
  if (!(await requireRole("administrateur"))) return json({ error: "Forbidden" }, 403);
  if (!isValidId(params.id)) return json({ error: "Invalid gallery ID." }, 400);
  await connectDB();
  const gallery = await prisma.galerie.findUnique({ where: { id: params.id } });
  if (!gallery) return json({ error: "Gallery not found." }, 404);
  await prisma.galerie.delete({ where: { id: params.id } });
  return json({ id: gallery.id }, 200, true);
}
