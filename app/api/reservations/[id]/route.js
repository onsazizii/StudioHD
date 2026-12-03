import { connectDB, prisma } from "@/lib/db";
import { getSession, json } from "@/lib/auth";
import { isValidId } from "@/lib/id";
// PATCH { action: "confirmer" | "annuler" }
export async function PATCH(req, { params }) {
  const s = await getSession(); if (!s) return json({ error: "Veuillez vous connecter." }, 401);
  if (!isValidId(params.id)) return json({ error: "Identifiant de réservation invalide." }, 400);
  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Une requête JSON valide est requise." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Une action sur la réservation est requise." }, 400);
  await connectDB();
  const r = await prisma.reservation.findUnique({ where: { id: params.id } });
  if (!r) return json({ error: "Réservation introuvable." }, 404);
  const isAdmin = s.role === "administrateur";
  if (!isAdmin && r.clientId !== s.id) return json({ error: "Accès interdit." }, 403);
  const { action } = input;
  if (action === "confirmer" && isAdmin && r.statutReservation === "en_attente") {
    return json(await prisma.reservation.update({
      where: { id: r.id },
      data: { statutReservation: "confirmee" },
    }));
  }
  if (action !== "annuler" || r.statutReservation === "annulee") return json({ error: "Action invalide." }, 400);

  const reservation = await prisma.reservation.update({
    where: { id: r.id },
    data: { statutReservation: "annulee" },
  });
  if (r.disponibiliteId) {
    await prisma.disponibilite.update({ where: { id: r.disponibiliteId }, data: { disponible: true } });
  }
  return json(reservation);
}
