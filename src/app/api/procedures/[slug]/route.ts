import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: { slug: string } }) {
  const procedure = await prisma.procedure.findUnique({
    where: { slug: params.slug },
    include: {
      institution: true,
      requirements: { orderBy: { order: "asc" } },
      questions: { orderBy: { order: "asc" }, include: { options: { orderBy: { order: "asc" } } } },
      rules: true,
    },
  });
  if (!procedure) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(procedure);
}
