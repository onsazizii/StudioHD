import bcrypt from "bcryptjs";
import { connectDB, prisma } from "@/lib/db";
import { signToken, json } from "@/lib/auth";
export async function POST(req) {
  let input;
  try {
    input = await req.json();
  } catch {
    return json({ error: "A valid JSON request is required." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Registration details are required." }, 400);

  const { nom, prenom, email: submittedEmail, motDePasse, telephone } = input;
  const email = typeof submittedEmail === "string" ? submittedEmail.trim().toLowerCase() : "";
  if (!nom || !prenom || !email || !motDePasse) return json({ error: "Missing fields" }, 400);

  let user;
  try {
    await connectDB();
    if (await prisma.user.findUnique({ where: { email } })) return json({ error: "Email already used" }, 409);
    user = await prisma.user.create({ data: { nom, prenom, email, telephone, motDePasse: await bcrypt.hash(motDePasse, 10) } });
  } catch (error) {
    if (error?.code === "P2002") return json({ error: "Email already used" }, 409);
    if (/P1000|AuthenticationFailed|SCRAM failure/i.test(error?.message || "")) {
      console.error("Registration failed because MongoDB authentication was rejected.");
      return json({ error: "Database authentication failed. Check the MongoDB username, password, and Atlas IP access list." }, 503);
    }
    throw error;
  }

  const res = json({ id: user.id, role: user.role }, 201, true);
  res.headers.append("Set-Cookie", `token=${await signToken(user)}; HttpOnly; Path=/; Max-Age=604800; SameSite=Lax`);
  return res;
}
