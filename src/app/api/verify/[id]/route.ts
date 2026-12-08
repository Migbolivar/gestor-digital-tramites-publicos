import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const submission = await prisma.submission.findUnique({
    where: { verifyCode: params.id },
    include: { items: { include: { requirement: true } }, procedure: { include: { institution: true } } },
  });
  if (!submission) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

  const url = new URL(req.url);
  if (url.searchParams.get("format") === "pdf") {
    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595, 842]);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    let y = 800;
    const draw = (text: string, size=11, f=font) => { page.drawText(text, { x: 40, y, size, font: f, color: rgb(0,0,0) }); y -= size + 6; };
    draw("Gestor Digital de Trámites Públicos", 16, bold);
    draw("Comprobante de pre-validación", 12, bold); y -= 6;
    draw(`Trámite: ${submission.procedure.name}`);
    draw(`Institución: ${submission.procedure.institution.name}`);
    draw(`ID verificación: ${submission.verifyCode}`);
    draw(`Fecha: ${submission.createdAt.toISOString().slice(0,19).replace('T',' ')}`);
    draw(`ID ciudadano (simulado): ${submission.nationalId || "N/A"}`);
    y -= 8; draw("Requisitos:", 12, bold);
    for (const item of submission.items) {
      const tag = item.status === "VALIDATED_BY_STATE" ? `[VALIDADO por ${item.source}]` : item.status === "UPLOADED" ? "[CARGADO]" : item.status === "READY" ? "[LISTO]" : "[PENDIENTE]";
      draw(`- ${item.requirement.name}: ${tag}`, 10);
      if (y < 100) { /* simple single-page MVP */ break; }
    }
    y -= 10;
    const base = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const verifyUrl = `${base}/verify/${submission.verifyCode}`;
    const qrDataUrl = await QRCode.toDataURL(verifyUrl);
    const pngBytes = Buffer.from(qrDataUrl.split(",")[1], "base64");
    const png = await pdf.embedPng(pngBytes);
    page.drawImage(png, { x: 40, y: Math.max(60, y-140), width: 120, height: 120 });
    page.drawText(`Verificar: ${verifyUrl}`, { x: 170, y: Math.max(120, y-80), size: 9, font, color: rgb(0.1,0.1,0.4) });

    const bytes = await pdf.save();
    return new NextResponse(Buffer.from(bytes), {
      headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="comprobante-${submission.verifyCode}.pdf"` },
    });
  }

  return NextResponse.json({
    verifyCode: submission.verifyCode,
    procedure: submission.procedure.name,
    institution: submission.procedure.institution.name,
    nationalId: submission.nationalId,
    createdAt: submission.createdAt,
    items: submission.items.map(i => ({ name: i.requirement.name, status: i.status, source: i.source, uploaded: i.uploaded })),
  });
}
