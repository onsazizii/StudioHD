import bcrypt from "bcryptjs";
import { connectDB, prisma } from "@/lib/db";
import { signToken, json } from "@/lib/auth";
export async function POST(req) {
  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "Une requête JSON valide est requise." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Les informations d’inscription sont requises." }, 400);

  const { nom, prenom, email: submittedEmail, motDePasse, telephone } = input;
  const email = typeof submittedEmail === "string" ? submittedEmail.trim().toLowerCase() : "";
  if (!nom || !prenom || !email || !motDePasse) return json({ error: "Veuillez remplir tous les champs obligatoires." }, 400);

  let user;
  try {
    await connectDB();
    if (await prisma.user.findUnique({ where: { email } })) return json({ error: "Cette adresse e-mail est déjà utilisée." }, 409);
    user = await prisma.user.create({ data: { nom, prenom, email, telephone, motDePasse: await bcrypt.hash(motDePasse, 10) } });
  } catch (error) {
    if (error?.code === "P2002") return json({ error: "Cette adresse e-mail est déjà utilisée." }, 409);
    if (/P1000|AuthenticationFailed|SCRAM failure/i.test(error?.message || "")) {
      console.error("Registration failed because MongoDB authentication was rejected.");
      return json({ error: "L’authentification à la base de données a échoué. Vérifiez les identifiants et les autorisations d’accès." }, 503);
    }
    throw error;
  }

  const res = json({ id: user.id, role: user.role }, 201, true);
  res.headers.append("Set-Cookie", `token=${await signToken(user)}; HttpOnly; Path=/; Max-Age=604800; SameSite=Lax`);
  return res;
}
