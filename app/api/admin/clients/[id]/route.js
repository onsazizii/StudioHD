import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
import { isValidId } from "@/lib/id";

export async function PATCH(req, { params }) {
  if (!(await requireRole("administrateur"))) return json({ error: "Accès interdit." }, 403);
  if (!isValidId(params.id)) return json({ error: "Identifiant client invalide." }, 400);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Une requête JSON valide est requise." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Les informations du client sont requises." }, 400);

  const nom = typeof input.nom === "string" ? input.nom.trim() : "";
  const prenom = typeof input.prenom === "string" ? input.prenom.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const telephone = typeof input.telephone === "string" ? input.telephone.trim() : "";
  if (!nom || nom.length > 100 || !prenom || prenom.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || telephone.length > 30) {
    return json({ error: "Saisissez un prénom, un nom, une adresse e-mail et un numéro de téléphone valides." }, 400);
  }

  await connectDB();
  const duplicate = await prisma.user.findUnique({ where: { email } });
  if (duplicate && duplicate.id !== params.id) return json({ error: "Un autre compte utilise déjà cette adresse e-mail." }, 409);
  const existing = await prisma.user.findFirst({ where: { id: params.id, role: "client" } });
  if (!existing) return json({ error: "Client introuvable." }, 404);
  const client = await prisma.user.update({
    where: { id: params.id },
    data: { nom, prenom, email, telephone },
    select: { id: true, nom: true, prenom: true, email: true, telephone: true, dateCreation: true },
  });
  return json(client);
}
