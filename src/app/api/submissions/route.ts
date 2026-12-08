import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
import QRCode from "qrcode";

export async function POST(req: Request) {
  const body = await req.json();
  const { procedureId, nationalId, answers, items } = body;
  if (!procedureId || !Array.isArray(items)) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }
  const verifyCode = randomBytes(6).toString("hex");
  const submission = await prisma.submission.create({
    data: {
      procedureId,
      nationalId: nationalId || null,
      answers: answers || {},
      verifyCode,
      items: { create: items.map((it: any) => ({
        requirementId: it.requirementId,
        status: it.status || "PENDING",
        uploaded: !!it.uploaded,
        filePath: it.filePath || null,
        source: it.source || null,
      })) },
    },
    include: { items: { include: { requirement: true } }, procedure: { include: { institution: true } } },
  });

  const base = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const verifyUrl = `${base}/verify/${verifyCode}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl);

  return NextResponse.json({
    ok: true,
    verifyCode,
    verifyUrl,
    qrDataUrl,
    submission: {
      id: submission.id,
      procedure: submission.procedure.name,
      institution: submission.procedure.institution.name,
      createdAt: submission.createdAt,
      items: submission.items.map(i => ({
        name: i.requirement.name,
        status: i.status,
        source: i.source,
      })),
    },
  });
}
