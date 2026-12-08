import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: { q?: string; institution?: string; category?: string } }) {
  const q = searchParams.q?.trim() || "";
  const institution = searchParams.institution || "";
  const category = searchParams.category || "";

  const [institutions, categories, procedures] = await Promise.all([
    prisma.institution.findMany({ orderBy: { name: "asc" } }),
    prisma.procedure.findMany({ select: { category: true }, distinct: ["category"] }),
    prisma.procedure.findMany({
      where: {
        active: true,
        ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] } : {}),
        ...(institution ? { institutionId: institution } : {}),
        ...(category ? { category } : {}),
      },
      include: { institution: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div style={{ display: "grid", gap: "2rem" }}>
      <section style={{ padding: "1.5rem 0 0.5rem", maxWidth: 760 }}>
        <p style={{ color: "var(--accent-dark)", fontSize: "0.9rem", fontWeight: 500, marginBottom: "0.75rem" }}>Portal ciudadano</p>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", lineHeight: 1.15, margin: 0, fontWeight: 600, maxWidth: 720 }}>
          Saber qué llevar, antes de ir.
        </h1>
        <p className="muted" style={{ marginTop: "1rem", fontSize: "1.05rem", maxWidth: 640, lineHeight: 1.7 }}>
          Consulta el trámite, responde unas preguntas según tu caso y obtén la lista exacta de requisitos. Si el Estado ya validó un documento, no te lo pedimos otra vez.
        </p>
      </section>

      <form className="card" style={{ padding: "1.25rem", display: "grid", gap: "0.9rem" }}>
        <div style={{ display: "grid", gap: "0.9rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          <div style={{ gridColumn: "span 2" }}>
            <label className="label" htmlFor="q">Buscar trámite</label>
            <input id="q" name="q" defaultValue={q} placeholder="Ej. cédula, partida de nacimiento..." className="input" />
          </div>
          <div>
            <label className="label" htmlFor="institution">Institución</label>
            <select id="institution" name="institution" defaultValue={institution} className="input">
              <option value="">Todas las instituciones</option>
              {institutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="category">Categoría</label>
            <select id="category" name="category" defaultValue={category} className="input">
              <option value="">Todas las categorías</option>
              {categories.map((c) => <option key={c.category} value={c.category}>{c.category}</option>)}
            </select>
          </div>
        </div>
        <div>
          <button className="btn-primary" type="submit">Buscar trámites</button>
        </div>
      </form>

      <section style={{ display: "grid", gap: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "1rem", flexWrap: "wrap" }}>
          <h2 style={{ margin: 0, fontSize: "1.35rem" }}>Trámites disponibles</h2>
          <span className="muted" style={{ fontSize: "0.9rem" }}>{procedures.length} resultado(s)</span>
        </div>

        {procedures.length === 0 && (
          <p className="card muted" style={{ padding: "1.25rem" }}>No encontramos trámites con ese criterio. Prueba otra palabra o filtro.</p>
        )}

        {procedures.map((p) => (
          <article key={p.id} className="card" style={{ padding: "1.25rem 1.25rem 1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", alignItems: "flex-start" }}>
              <div style={{ maxWidth: 700 }}>
                <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--ink-muted)" }}>{p.institution.name} · {p.category}</p>
                <h3 style={{ margin: "0.3rem 0 0.4rem", fontSize: "1.35rem", fontWeight: 600 }}>
                  <Link href={`/tramites/${p.slug}`} style={{ textDecoration: "none", color: "var(--ink)" }}>{p.name}</Link>
                </h3>
                <p className="muted" style={{ margin: 0, maxWidth: 640, lineHeight: 1.65 }}>{p.description}</p>
              </div>
              <Link href={`/tramites/${p.slug}`} className="btn-secondary" style={{ textDecoration: "none", whiteSpace: "nowrap" }}>Ver ficha</Link>
            </div>
            <div style={{ marginTop: "1rem", paddingTop: "0.85rem", borderTop: "1px solid #ececea", display: "flex", gap: "1rem 1.5rem", flexWrap: "wrap", fontSize: "0.86rem", color: "var(--ink-muted)" }}>
              <span>Tiempo estimado: <strong style={{ color: "var(--ink)", fontWeight: 500 }}>{p.estimatedDays} días</strong></span>
              <span>Costo: <strong style={{ color: "var(--ink)", fontWeight: 500 }}>{Number(p.cost) === 0 ? "Sin costo" : `${p.cost} ${p.currency}`}</strong></span>
              <span>Canal: <strong style={{ color: "var(--ink)", fontWeight: 500 }}>{p.channel}</strong></span>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
