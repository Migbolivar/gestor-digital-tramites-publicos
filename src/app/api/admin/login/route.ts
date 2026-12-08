import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sessionCookie } from "@/lib/auth";
import { createHash } from "crypto";

export async function POST(req: Request) {
  const { email, password } = await req.json();
  const user = await prisma.adminUser.findUnique({ where: { email } });
  const hash = createHash("sha256").update(password || "").digest("hex");
  if (!user || user.passwordHash !== hash) {
    return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  const c = sessionCookie(email);
  res.cookies.set(c.name, c.value, { httpOnly: c.httpOnly, path: c.path, sameSite: c.sameSite });
  return res;
}
