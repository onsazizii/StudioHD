import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
import { isValidObjectId } from "@/lib/object-id";

export const runtime = "nodejs";

const maxFileSize = 10 * 1024 * 1024;
const maxRequestSize = 50 * 1024 * 1024;

function getImageType(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { mime: "image/jpeg", extension: "jpg" };
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: "image/png", extension: "png" };
  if (bytes.length >= 6 && ["GIF87a", "GIF89a"].includes(bytes.toString("ascii", 0, 6))) return { mime: "image/gif", extension: "gif" };
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return { mime: "image/webp", extension: "webp" };
  return null;
}

export async function POST(request) {
  if (!(await requireRole("administrateur"))) return json({ error: "Forbidden" }, 403);

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return json({ error: "A valid multipart image upload is required." }, 400);
  }

  const files = formData.getAll("photos");
  const reservationId = formData.get("reservation");
  if (typeof reservationId !== "string" || !isValidObjectId(reservationId)) {
    return json({ error: "Choose a valid reservation for these photos." }, 400);
  }
  if (!files.length || files.length > 50 || files.some((file) => !file || typeof file === "string" || typeof file.arrayBuffer !== "function")) {
    return json({ error: "Choose between 1 and 50 image files." }, 400);
  }
  if (files.some((file) => file.size <= 0 || file.size > maxFileSize) || files.reduce((total, file) => total + file.size, 0) > maxRequestSize) {
    return json({ error: "Each photo must be 10 MB or smaller, and an upload can total up to 50 MB." }, 413);
  }

  const readyFiles = [];
  for (const file of files) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const imageType = getImageType(bytes);
    if (!imageType || (file.type && file.type !== imageType.mime)) {
      return json({ error: "Only valid JPEG, PNG, GIF, or WebP image files are accepted." }, 400);
    }
    const name = file.name.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 150) || `Photo.${imageType.extension}`;
    readyFiles.push({ bytes, name, extension: imageType.extension });
  }

  await connectDB();
  const reservation = await prisma.reservation.findUnique({ where: { id: reservationId }, select: { id: true } });
  if (!reservation) return json({ error: "Reservation not found." }, 404);

  const uploadDirectory = path.join(process.cwd(), "data", "gallery-photos");
  await mkdir(uploadDirectory, { recursive: true });
  const uploaded = [];
  for (const file of readyFiles) {
    const filename = `${randomUUID()}.${file.extension}`;
    await writeFile(path.join(uploadDirectory, filename), file.bytes, { flag: "wx" });
    uploaded.push({ nom: file.name, url: `/api/gallery-photos/${reservation.id}/${filename}` });
  }

  return json({ photos: uploaded }, 201);
}
