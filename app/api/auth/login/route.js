import bcrypt from "bcryptjs";
import { connectDB, prisma } from "@/lib/db";
import { signToken, json } from "@/lib/auth";
export async function POST(req) {
  await connectDB();
  const { email, motDePasse } = await req.json();
  const normalizedEmail = typeof email === "string" ? email.toLowerCase() : "";
  const user = normalizedEmail ? await prisma.user.findUnique({ where: { email: normalizedEmail } }) : null;
  if (!user || !(await bcrypt.compare(motDePasse || "", user.motDePasse))) return json({ error: "Adresse e-mail ou mot de passe incorrect." }, 401);
  const res = json({ id: user.id, role: user.role }, 200, true);
  res.headers.append("Set-Cookie", `token=${await signToken(user)}; HttpOnly; Path=/; Max-Age=604800; SameSite=Lax`);
  return res;
}
