import { connectDB, prisma } from "@/lib/db";
import { requireRole, json } from "@/lib/auth";

export async function GET() {
  if (!(await requireRole("administrateur"))) return json({ error: "Accès interdit." }, 403);

  await connectDB();
  const clients = await prisma.user.findMany({
    where: { role: "client" },
    select: { id: true, nom: true, prenom: true, email: true, telephone: true, dateCreation: true },
    orderBy: [{ nom: "asc" }, { prenom: "asc" }],
  });
  return json(clients);
}
