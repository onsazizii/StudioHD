import { readFile } from "node:fs/promises";
import path from "node:path";
import { connectDB, prisma } from "@/lib/db";
import { getSession, json } from "@/lib/auth";
import { isValidObjectId } from "@/lib/object-id";

const imageTypes = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

export const runtime = "nodejs";

export async function GET(request, { params }) {
  const session = await getSession();
  if (!session) return json({ error: "Unauthorized" }, 401);
  if (!isValidObjectId(params.reservationId) || !/^[a-f\d-]{36}\.(?:jpe?g|png|webp|gif)$/i.test(params.filename)) {
    return json({ error: "Photo not found." }, 404);
  }

  await connectDB();
  const gallery = await prisma.galerie.findUnique({
    where: { reservationId: params.reservationId },
    select: {
      privee: true,
      photos: true,
      reservation: { select: { clientId: true } },
    },
  });
  const photoUrl = `/api/gallery-photos/${params.reservationId}/${params.filename}`;
  if (!gallery || !gallery.photos.some((photo) => photo.url === photoUrl)) {
    return json({ error: "Photo not found." }, 404);
  }
  if (session.role !== "administrateur" && (gallery.privee || gallery.reservation.clientId !== session.id)) {
    return json({ error: "Forbidden" }, 403);
  }

  const extension = params.filename.split(".").pop().toLowerCase();
  try {
    const bytes = await readFile(path.join(process.cwd(), "data", "gallery-photos", params.filename));
    return new Response(bytes, {
      headers: {
        "Content-Type": imageTypes[extension],
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error.code === "ENOENT") return json({ error: "Photo not found." }, 404);
    throw error;
  }
}
