import { cookies } from "next/headers";
import { createHmac } from "crypto";
import { prisma } from "./prisma";

const COOKIE = "admin_session";
const secret = process.env.AUTH_SECRET || "dev-secret";

export function sign(value: string) {
  const sig = createHmac("sha256", secret).update(value).digest("hex");
  return `${value}.${sig}`;
}
export function verify(token: string | undefined) {
  if (!token) return null;
  const [value, sig] = token.split(".");
  if (!value || !sig) return null;
  const expected = createHmac("sha256", secret).update(value).digest("hex");
  return sig === expected ? value : null;
}
export function hashPassword(pw: string) {
  return createHmac("sha256", secret).update(pw).digest("hex");
}
export async function getAdmin() {
  const c = cookies().get(COOKIE)?.value;
  const email = verify(c);
  if (!email) return null;
  return prisma.adminUser.findUnique({ where: { email } });
}
export function sessionCookie(email: string) {
  return { name: COOKIE, value: sign(email), httpOnly: true, path: "/", sameSite: "lax" as const };
}
export function clearCookie() {
  return { name: COOKIE, value: "", httpOnly: true, path: "/", maxAge: 0 };
}
