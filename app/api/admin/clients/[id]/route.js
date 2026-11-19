import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";
import { isValidObjectId } from "@/lib/object-id";

export async function PATCH(req, { params }) {
  if (!(await requireRole("administrateur"))) return json({ error: "Forbidden" }, 403);
  if (!isValidObjectId(params.id)) return json({ error: "Invalid client ID." }, 400);

  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "A valid JSON request is required." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Client details are required." }, 400);

  const nom = typeof input.nom === "string" ? input.nom.trim() : "";
  const prenom = typeof input.prenom === "string" ? input.prenom.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const telephone = typeof input.telephone === "string" ? input.telephone.trim() : "";
  if (!nom || nom.length > 100 || !prenom || prenom.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || telephone.length > 30) {
    return json({ error: "Enter a valid first name, last name, email, and phone number." }, 400);
  }

  await connectDB();
  const duplicate = await prisma.user.findUnique({ where: { email } });
  if (duplicate && duplicate.id !== params.id) return json({ error: "Another account already uses this email address." }, 409);
  const existing = await prisma.user.findFirst({ where: { id: params.id, role: "client" } });
  if (!existing) return json({ error: "Client not found." }, 404);
  const client = await prisma.user.update({
    where: { id: params.id },
    data: { nom, prenom, email, telephone },
    select: { id: true, nom: true, prenom: true, email: true, telephone: true, dateCreation: true },
  });
  return json(client);
}
