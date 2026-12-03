
import { randomUUID } from "node:crypto";

import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
import { isValidId } from "@/lib/id";

export const runtime = "nodejs";

const maxFileSize = 10 * 1024 * 1024;
const maxRequestSize = 50 * 1024 * 1024;

function getImageType(bytes) {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return { mime: "image/jpeg", extension: "jpg" };
  }

  if (
    bytes.length >= 8 &&
    bytes.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    )
  ) {
    return { mime: "image/png", extension: "png" };
  }

  if (
    bytes.length >= 6 &&
    ["GIF87a", "GIF89a"].includes(bytes.toString("ascii", 0, 6))
  ) {
    return { mime: "image/gif", extension: "gif" };
  }

  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { mime: "image/webp", extension: "webp" };
  }

  return null;
}

// ==========================================
// GET: Retrieve gallery photos
// ==========================================

export async function GET(request) {
  if (!(await requireRole("administrateur"))) {
    return json({ error: "Accès réservé à l’administration." }, 403);
  }

  try {
    const { searchParams } = new URL(request.url);
    const reservationId = searchParams.get("reservation");

    if (!reservationId || !isValidId(reservationId)) {
      return json({ error: "Identifiant de réservation invalide." }, 400);
    }

    await connectDB();

    const galerie = await prisma.galerie.findUnique({
      where: { reservationId },

      select: {
        id: true,
        reservationId: true,
        titre: true,
        privee: true,
        dateCreation: true,

        images: {
          select: {
            id: true,
            nom: true,
            filename: true,
            mimeType: true,
            dateCreation: true,
          },
          orderBy: {
            dateCreation: "desc",
          },
        },
      },
    });

    if (!galerie) {
      return json({
        galerie: null,
        photos: [],
      });
    }

    const photos = galerie.images.map((photo) => ({
      id: photo.id,
      nom: photo.nom,
      mimeType: photo.mimeType,
      dateCreation: photo.dateCreation,
      url: `/api/gallery-photos/${reservationId}/${photo.filename}`,
    }));

    return json({
      galerie: {
        id: galerie.id,
        reservationId: galerie.reservationId,
        titre: galerie.titre,
        privee: galerie.privee,
        dateCreation: galerie.dateCreation,
      },
      photos,
    });

  } catch (error) {
    console.error("GET gallery error:", error);

    return json({
      error: "La galerie n’a pas pu être chargée."
    }, 500);
  }
}

// ==========================================
// POST: Upload images directly into PostgreSQL
// ==========================================

export async function POST(request) {
  if (!(await requireRole("administrateur"))) {
    return json({ error: "Accès réservé à l’administration." }, 403);
  }

  let formData;

  try {
    formData = await request.formData();
  } catch {
    return json({
      error: "Un envoi valide de fichiers image est requis."
    }, 400);
  }

  const files = formData.getAll("photos");
  const reservationId = formData.get("reservation");

  if (
    typeof reservationId !== "string" ||
    !isValidId(reservationId)
  ) {
    return json({
      error: "Choisissez une réservation valide."
    }, 400);
  }

  if (
    !files.length ||
    files.length > 50 ||
    files.some(
      (file) =>
        !file ||
        typeof file === "string" ||
        typeof file.arrayBuffer !== "function"
    )
  ) {
    return json({
      error: "Sélectionnez entre 1 et 50 fichiers image."
    }, 400);
  }

  if (
    files.some(
      (file) => file.size <= 0 || file.size > maxFileSize
    ) ||
    files.reduce((total, file) => total + file.size, 0) >
      maxRequestSize
  ) {
    return json({
      error: "Chaque photo doit faire 10 Mo maximum. Taille totale maximale : 50 Mo."
    }, 413);
  }

  // Validate images before database insertion
  const readyFiles = [];

  for (const file of files) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const imageType = getImageType(bytes);

    if (!imageType || (file.type && file.type !== imageType.mime)) {
      return json({
        error: "Seules les images JPEG, PNG, GIF ou WebP valides sont acceptées."
      }, 400);
    }

    const nom =
      file.name
        .replace(/[\u0000-\u001f\u007f]/g, "")
        .trim()
        .slice(0, 150) || `Photo.${imageType.extension}`;

    readyFiles.push({
      id: randomUUID(),
      filename: `${randomUUID()}.${imageType.extension}`,
      nom,
      mimeType: imageType.mime,
      contenu: bytes,
    });
  }

  try {
    await connectDB();

    const reservation = await prisma.reservation.findUnique({
      where: { id: reservationId },
      select: { id: true },
    });

    if (!reservation) {
      return json({
        error: "Réservation introuvable."
      }, 404);
    }

    // All database operations succeed or fail together
    const result = await prisma.$transaction(async (tx) => {

      // Create gallery if necessary
      const galerie = await tx.galerie.upsert({
        where: {
          reservationId: reservation.id,
        },

        create: {
          reservationId: reservation.id,
        },

        update: {},
      });

      // Save actual image bytes in PostgreSQL
      await tx.photo.createMany({
        data: readyFiles.map((file) => ({
          id: file.id,
          filename: file.filename,
          nom: file.nom,
          mimeType: file.mimeType,
          contenu: file.contenu,
          galerieId: galerie.id,
        })),
      });

      return tx.photo.findMany({
        where: {
          galerieId: galerie.id,
          id: {
            in: readyFiles.map((file) => file.id),
          },
        },
        select: {
          id: true,
          nom: true,
          filename: true,
          mimeType: true,
          dateCreation: true,
        },
      });
    });

    const uploaded = result.map((photo) => ({
      id: photo.id,
      nom: photo.nom,
      mimeType: photo.mimeType,
      dateCreation: photo.dateCreation,
      url: `/api/gallery-photos/${reservation.id}/${photo.filename}`,
    }));

    return json({
      message: "Les photos ont bien été enregistrées dans PostgreSQL.",
      photos: uploaded,
    }, 201);

  } catch (error) {
    console.error("POST gallery upload error:", error);

    return json({
      error: "Les photos n’ont pas pu être enregistrées dans PostgreSQL."
    }, 500);
  }
}
