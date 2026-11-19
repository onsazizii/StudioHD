import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
const key = () => new TextEncoder().encode(process.env.JWT_SECRET);
export async function signToken(user) {
  return new SignJWT({ id: String(user.id || user._id), role: user.role })
    .setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(key());
}
export async function getSession() {
  const t = cookies().get("token")?.value;
  if (!t) return null;
  try { return (await jwtVerify(t, key())).payload; } catch { return null; }
}
// returns session or null if not allowed
export async function requireRole(role) {
  const s = await getSession();
  if (!s || (role && s.role !== role)) return null;
  return s;
}
function serializePrismaIds(value) {
  if (Array.isArray(value)) return value.map(serializePrismaIds);
  if (!value || typeof value !== "object" || value instanceof Date) return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [
    key === "id" ? "_id" : key,
    serializePrismaIds(item),
  ]));
}

export const json = (data, status = 200, preserveIds = false) => Response.json(
  preserveIds ? data : serializePrismaIds(data),
  { status },
);
