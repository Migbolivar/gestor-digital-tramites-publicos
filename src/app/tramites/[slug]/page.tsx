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
    <div className="space-y-6">
      <Link href="/" className="text-sm text-blue-700 hover:underline">← Volver al catálogo</Link>
      <section className="rounded-lg border bg-white p-6">
        <p className="text-sm text-slate-500">{procedure.institution.name} · {procedure.category}</p>
        <h1 className="text-2xl font-bold">{procedure.name}</h1>
        <p className="mt-2 text-slate-700">{procedure.description}</p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div><dt className="text-sm text-slate-500">Tiempo estimado</dt><dd>{procedure.estimatedDays} días hábiles</dd></div>
          <div><dt className="text-sm text-slate-500">Costo / aranceles</dt><dd>{Number(procedure.cost) === 0 ? "Sin costo" : `${procedure.cost} ${procedure.currency}`}</dd></div>
          <div><dt className="text-sm text-slate-500">Vigencia</dt><dd>{procedure.validity}</dd></div>
          <div><dt className="text-sm text-slate-500">Canal de atención</dt><dd>{procedure.channel}</dd></div>
          <div className="sm:col-span-2"><dt className="text-sm text-slate-500">Ubicación / oficina</dt><dd>{procedure.officeAddress}</dd></div>
        </dl>
      </section>

      <section className="rounded-lg border bg-white p-6">
        <h2 className="text-lg font-semibold">Requisitos generales (referenciales)</h2>
        <p className="text-sm text-slate-600">La lista final depende de tu caso. Usa “Ver mis requisitos” para personalizarla.</p>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {procedure.requirements.map((r) => <li key={r.id}>{r.name}</li>)}
        </ul>
        <Link href={`/tramites/${procedure.slug}/caso`} className="mt-4 inline-block rounded bg-blue-700 px-4 py-2 text-white">Ver mis requisitos</Link>
      </section>
    </div>
  );
}
