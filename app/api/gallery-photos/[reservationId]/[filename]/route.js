
import { connectDB, prisma } from "@/lib/db";
import { getSession, json } from "@/lib/auth";
import { isValidId } from "@/lib/id";

export const runtime = "nodejs";

const imageTypes = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);

export async function GET(request, { params }) {
  try {
    const session = await getSession();

    if (!session) {
      return json({ error: "Veuillez vous connecter." }, 401);
    }

    const { reservationId, filename } = await params;

    if (!isValidId(reservationId) || !/^[a-f\d-]{36}\.(?:jpe?g|png|webp|gif)$/i.test(filename)) {
      return json({ error: "Photo introuvable." }, 404);
    }

    await connectDB();

    const photo = await prisma.photo.findUnique({
      where: { filename },
      select: {
        contenu: true,
        mimeType: true,
        galerie: {
          select: {
            reservationId: true,
            privee: true,
            reservation: { select: { clientId: true } },
          },
        },
      },
    });

    if (!photo || photo.galerie.reservationId !== reservationId || !imageTypes.has(photo.mimeType)) {
      return json({ error: "Photo introuvable." }, 404);
    }

    const isAdmin = session.role === "administrateur";
    const isOwner = photo.galerie.reservation.clientId === session.id;

    if (!isAdmin && (!isOwner || photo.galerie.privee)) {
      return json({ error: "Accès interdit." }, 403);
    }

    return new Response(photo.contenu, {
      headers: {
        "Content-Type": photo.mimeType,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Client gallery error:", error);
    return json({
      error: "La photo n’a pas pu être chargée."
    }, 500);
  }
}
