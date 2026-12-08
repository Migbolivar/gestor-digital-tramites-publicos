import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const nationalId = params.id;
  const citizen = await prisma.citizenProfile.findUnique({
    where: { nationalId },
    include: { documents: true },
  });
  if (!citizen) {
    return NextResponse.json({ nationalId, documents: [], message: "No records" });
  }
  return NextResponse.json({
    nationalId: citizen.nationalId,
    documents: citizen.documents.map((d) => ({
      documentType: d.documentType,
      status: d.status,
      issuer: d.issuer,
      issuedAt: d.issuedAt.toISOString().slice(0, 10),
      expiresAt: d.expiresAt ? d.expiresAt.toISOString().slice(0, 10) : null,
    })),
  });
}
