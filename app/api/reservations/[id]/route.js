import { connectDB, prisma } from "@/lib/db";
import { getSession, json } from "@/lib/auth";
import { isValidObjectId } from "@/lib/object-id";
// PATCH { action: "confirmer" | "annuler" }
export async function PATCH(req, { params }) {
  const s = await getSession(); if (!s) return json({ error: "Unauthorized" }, 401);
  if (!isValidObjectId(params.id)) return json({ error: "Invalid reservation ID." }, 400);
  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "A valid JSON request is required." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Reservation action is required." }, 400);
  await connectDB();
  const r = await prisma.reservation.findUnique({ where: { id: params.id } });
  if (!r) return json({ error: "Not found" }, 404);
  const isAdmin = s.role === "administrateur";
  if (!isAdmin && r.clientId !== s.id) return json({ error: "Forbidden" }, 403);
  const { action } = input;
  if (action === "confirmer" && isAdmin && r.statutReservation === "en_attente") {
    return json(await prisma.reservation.update({
      where: { id: r.id },
      data: { statutReservation: "confirmee" },
    }));
  }
  if (action !== "annuler" || r.statutReservation === "annulee") return json({ error: "Invalid action" }, 400);

  const reservation = await prisma.reservation.update({
    where: { id: r.id },
    data: { statutReservation: "annulee" },
  });
  if (r.disponibiliteId) {
    await prisma.disponibilite.update({ where: { id: r.disponibiliteId }, data: { disponible: true } });
  }
  return json(reservation);
}
