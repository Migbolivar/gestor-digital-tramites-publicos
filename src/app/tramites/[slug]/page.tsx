import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ProcedurePage({ params }: { params: { slug: string } }) {
  const procedure = await prisma.procedure.findUnique({
    where: { slug: params.slug },
    include: { institution: true, requirements: { orderBy: { order: "asc" } } },
  });
  if (!procedure) return notFound();

  return (
    <div style={{ display: "grid", gap: "1.5rem", maxWidth: 860 }}>
      <Link href="/" style={{ color: "var(--ink-muted)", fontSize: "0.9rem", textDecoration: "none" }}>← Volver al catálogo</Link>
      <section className="card" style={{ padding: "1.75rem" }}>
        <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ink-muted)" }}>{procedure.institution.name} · {procedure.category}</p>
        <h1 style={{ margin: "0.35rem 0 0.75rem", fontSize: "clamp(1.8rem, 3vw, 2.6rem)", lineHeight: 1.2 }}>{procedure.name}</h1>
        <p className="muted" style={{ margin: 0, maxWidth: 680, lineHeight: 1.75 }}>{procedure.description}</p>

        <dl style={{ marginTop: "1.5rem", display: "grid", gap: "1rem 2rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          <div><dt className="label">Tiempo estimado</dt><dd style={{ margin: 0 }}>{procedure.estimatedDays} días hábiles</dd></div>
          <div><dt className="label">Costo</dt><dd style={{ margin: 0 }}>{Number(procedure.cost) === 0 ? "Sin costo" : `${procedure.cost} ${procedure.currency}`}</dd></div>
          <div><dt className="label">Vigencia</dt><dd style={{ margin: 0 }}>{procedure.validity}</dd></div>
          <div><dt className="label">Canal de atención</dt><dd style={{ margin: 0 }}>{procedure.channel}</dd></div>
          <div style={{ gridColumn: "1 / -1" }}><dt className="label">Dónde acudir</dt><dd style={{ margin: 0 }}>{procedure.officeAddress}</dd></div>
        </dl>
      </section>

      <section className="card" style={{ padding: "1.5rem" }}>
        <h2 style={{ margin: 0, fontSize: "1.3rem" }}>Requisitos generales</h2>
        <p className="muted" style={{ marginTop: "0.4rem", maxWidth: 640, lineHeight: 1.7 }}>
          Esta es la referencia base. La lista final depende de tu caso; al responder unas preguntas te mostramos solo lo que te aplica.
        </p>
        <ul style={{ margin: "1rem 0 0", paddingLeft: "1.1rem", lineHeight: 1.9 }}>
          {procedure.requirements.map((r) => <li key={r.id}>{r.name}</li>)}
        </ul>
        <div style={{ marginTop: "1.25rem" }}>
          <Link href={`/tramites/${procedure.slug}/caso`} className="btn-primary" style={{ textDecoration: "none" }}>Ver mis requisitos</Link>
        </div>
      </section>
    </div>
  );
}
