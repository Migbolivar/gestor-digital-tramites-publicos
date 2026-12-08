import { NextResponse } from "next/server";
import { clearCookie } from "@/lib/auth";

export async function POST() {
  const res = NextResponse.redirect(new URL("/admin/login", process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"));
  const c = clearCookie();
  res.cookies.set(c.name, c.value, { httpOnly: true, path: c.path, maxAge: 0 });
  return res;
}
