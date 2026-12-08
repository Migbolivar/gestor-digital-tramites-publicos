import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function VerifyPage({ params }: { params: { id: string } }) {
  const sub = await prisma.submission.findUnique({
    where: { verifyCode: params.id },
    include: { items: { include: { requirement: true } }, procedure: { include: { institution: true } } },
  });
  if (!sub) {
    return (
      <div className="card" style={{ padding: "2rem", maxWidth: 700 }}>
        <p style={{ color: "var(--danger)", fontWeight: 600, margin: 0 }}>Comprobante no encontrado</p>
        <h1 style={{ marginTop: "0.4rem" }}>No existe un comprobante con este código</h1>
        <p className="muted">Verifica el enlace o el código QR.</p>
        <Link href="/" className="btn-secondary" style={{ textDecoration: "none" }}>Ir al inicio</Link>
      </div>
    );
  }
  return (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: 860 }}>
      <div>
        <p style={{ color: "var(--valid)", fontWeight: 600, margin: 0, fontSize: "0.9rem" }}>Comprobante válido</p>
        <h1 style={{ margin: "0.3rem 0 0", fontSize: "2rem" }}>Verificación de pre-validación</h1>
      </div>
      <div className="card" style={{ padding: "1.5rem", display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        <div><p className="label">Trámite</p><p style={{ margin: 0 }}>{sub.procedure.name}</p></div>
        <div><p className="label">Institución</p><p style={{ margin: 0 }}>{sub.procedure.institution.name}</p></div>
        <div><p className="label">ID ciudadano</p><p style={{ margin: 0 }}>{sub.nationalId || "N/A"}</p></div>
        <div><p className="label">Fecha</p><p style={{ margin: 0 }}>{sub.createdAt.toISOString().slice(0, 19).replace("T", " ")}</p></div>
        <div style={{ gridColumn: "1 / -1" }}><p className="label">Código de verificación</p><p style={{ margin: 0, fontFamily: "monospace" }}>{sub.verifyCode}</p></div>
      </div>
      <div className="card" style={{ padding: "1.5rem" }}>
        <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>Requisitos</h2>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.6rem" }}>
          {sub.items.map(i => (
            <li key={i.id} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", padding: "0.75rem 0", borderBottom: "1px solid #ececea", flexWrap: "wrap" }}>
              <span>{i.requirement.name}</span>
              <span className={i.status === "VALIDATED_BY_STATE" ? "pill pill-valid" : i.status === "PENDING" ? "pill pill-pending" : "pill"}>
                {i.status === "VALIDATED_BY_STATE" ? `Validado por ${i.source}` : i.status === "UPLOADED" ? "Cargado" : i.status === "READY" ? "Listo" : "Pendiente"}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div><a className="btn-primary" style={{ textDecoration: "none" }} href={`/api/verify/${sub.verifyCode}?format=pdf`} target="_blank">Descargar PDF</a></div>
    </div>
  );
}
