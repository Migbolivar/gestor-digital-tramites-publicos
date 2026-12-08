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
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold">Catálogo de trámites</h1>
        <p className="text-slate-600">Encuentra el trámite, revisa requisitos y genera tu comprobante antes de ir.</p>
      </section>

      <form className="grid gap-3 rounded-lg border bg-white p-4 md:grid-cols-4">
        <input name="q" defaultValue={q} placeholder="Buscar trámite..." className="rounded border p-2 md:col-span-2" />
        <select name="institution" defaultValue={institution} className="rounded border p-2">
          <option value="">Todas las instituciones</option>
          {institutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
        <select name="category" defaultValue={category} className="rounded border p-2">
          <option value="">Todas las categorías</option>
          {categories.map((c) => <option key={c.category} value={c.category}>{c.category}</option>)}
        </select>
        <button className="rounded bg-blue-700 px-4 py-2 text-white md:col-span-4 md:w-fit">Buscar</button>
      </form>

      <section className="grid gap-4">
        {procedures.length === 0 && <p className="rounded border bg-white p-4 text-slate-600">No encontramos trámites. Prueba otra palabra o filtro.</p>}
        {procedures.map((p) => (
          <article key={p.id} className="rounded-lg border bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-sm text-slate-500">{p.institution.name} · {p.category}</p>
                <h2 className="text-lg font-semibold">{p.name}</h2>
                <p className="text-sm text-slate-700">{p.description}</p>
              </div>
              <Link href={`/tramites/${p.slug}`} className="rounded bg-blue-700 px-3 py-2 text-sm text-white">Ver ficha</Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
              <span>⏱ {p.estimatedDays} días</span>
              <span>💰 {Number(p.cost) === 0 ? "Sin costo" : `${p.cost} ${p.currency}`}</span>
              <span>📌 {p.channel}</span>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
