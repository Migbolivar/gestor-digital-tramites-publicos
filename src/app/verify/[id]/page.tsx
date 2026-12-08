import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function VerifyPage({ params }: { params: { id: string } }) {
  const sub = await prisma.submission.findUnique({
    where: { verifyCode: params.id },
    include: { items: { include: { requirement: true } }, procedure: { include: { institution: true } } },
  });
  if (!sub) {
    return <div className="rounded border bg-white p-6"><h1 className="text-xl font-bold text-red-700">Comprobante no encontrado</h1><p>El código no existe.</p><Link href="/" className="text-blue-700 underline">Ir al inicio</Link></div>;
  }
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Verificación de comprobante</h1>
      <div className="rounded-lg border bg-white p-6 space-y-2">
        <p><span className="font-semibold">Estado:</span> <span className="text-green-700">VÁLIDO</span></p>
        <p><span className="font-semibold">Trámite:</span> {sub.procedure.name}</p>
        <p><span className="font-semibold">Institución:</span> {sub.procedure.institution.name}</p>
        <p><span className="font-semibold">ID ciudadano:</span> {sub.nationalId || "N/A"}</p>
        <p><span className="font-semibold">Fecha:</span> {sub.createdAt.toISOString().slice(0,19).replace("T"," ")}</p>
        <p><span className="font-semibold">Código:</span> <span className="font-mono">{sub.verifyCode}</span></p>
      </div>
      <div className="rounded-lg border bg-white p-6">
        <h2 className="font-semibold mb-2">Requisitos</h2>
        <ul className="space-y-2">
          {sub.items.map(i => (
            <li key={i.id} className="flex justify-between border-b py-1 text-sm">
              <span>{i.requirement.name}</span>
              <span className={i.status === "VALIDATED_BY_STATE" ? "text-green-700" : i.status === "PENDING" ? "text-amber-700" : "text-blue-700"}>
                {i.status === "VALIDATED_BY_STATE" ? `Validado por ${i.source}` : i.status}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <a className="inline-block rounded bg-blue-700 px-4 py-2 text-white" href={`/api/verify/${sub.verifyCode}?format=pdf`} target="_blank">Descargar PDF</a>
    </div>
  );
}
