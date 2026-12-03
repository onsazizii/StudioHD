import { connectDB, prisma } from "@/lib/db";
import { COUPLE_SHOOT_GALLERY_ID } from "@/lib/portfolio-gallery";

export const runtime = "nodejs";

const imageTypes = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);
const safeImageFilename = /^[A-Za-z0-9_-][A-Za-z0-9._-]*\.(?:jpe?g|png|webp|gif)$/i;

export async function GET(request, { params }) {
  const { filename } = await params;
  if (filename.length > 255 || !safeImageFilename.test(filename)) {
    return new Response("Photo introuvable.", { status: 404 });
  }

  await connectDB();
  const photo = await prisma.photo.findFirst({
    where: { filename, galerieId: COUPLE_SHOOT_GALLERY_ID },
    select: { contenu: true, mimeType: true },
  });

  if (!photo || !imageTypes.has(photo.mimeType)) {
    return new Response("Photo introuvable.", { status: 404 });
  }

  return new Response(photo.contenu, {
    headers: {
      "Content-Type": photo.mimeType,
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
