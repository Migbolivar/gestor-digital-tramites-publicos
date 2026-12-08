import { prisma } from "@/lib/prisma";
import { getAdmin } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export default async function EditProcedure({ params }: { params: { id: string } }) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  const p = await prisma.procedure.findUnique({ where: { id: params.id }, include: { requirements: { orderBy: { order: "asc" } }, institution: true } });
  if (!p) return notFound();

  async function save(formData: FormData) {
    "use server";
    const admin = await getAdmin();
    if (!admin) redirect("/admin/login");
    const name = String(formData.get("name") || "");
    const description = String(formData.get("description") || "");
    const estimatedDays = Number(formData.get("estimatedDays") || 0);
    const cost = Number(formData.get("cost") || 0);
    const validity = String(formData.get("validity") || "");
    const channel = String(formData.get("channel") || "");
    const officeAddress = String(formData.get("officeAddress") || "");
    await prisma.procedure.update({ where: { id: p.id }, data: { name, description, estimatedDays, cost, validity, channel, officeAddress } });

    // update requirement names/descriptions
    for (const r of p.requirements) {
      const rname = formData.get(`req_${r.id}_name`);
      const rdesc = formData.get(`req_${r.id}_desc`);
      if (typeof rname === "string") {
        await prisma.requirement.update({ where: { id: r.id }, data: { name: rname, description: typeof rdesc === "string" ? rdesc : r.description } });
      }
    }

    const last = await prisma.procedureVersion.findFirst({ where: { procedureId: p.id }, orderBy: { version: "desc" } });
    const version = (last?.version || 0) + 1;
    const snapshot = await prisma.procedure.findUnique({ where: { id: p.id }, include: { requirements: true, questions: { include: { options: true } }, rules: true } });
    await prisma.procedureVersion.create({ data: { procedureId: p.id, version, status: "PUBLISHED", publishedBy: admin.email, snapshot: snapshot as any } });

    revalidatePath("/");
    revalidatePath(`/tramites/${p.slug}`);
    redirect("/admin");
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Editar trámite</h1>
      <p className="text-slate-600">{p.institution.name}</p>
      <form action={save} className="space-y-4 rounded-lg border bg-white p-4">
        <label className="block text-sm">Nombre<input name="name" defaultValue={p.name} className="mt-1 w-full rounded border p-2" /></label>
        <label className="block text-sm">Descripción<textarea name="description" defaultValue={p.description} className="mt-1 w-full rounded border p-2" /></label>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="block text-sm">Días estimados<input name="estimatedDays" type="number" defaultValue={p.estimatedDays} className="mt-1 w-full rounded border p-2" /></label>
          <label className="block text-sm">Costo<input name="cost" type="number" step="0.01" defaultValue={Number(p.cost)} className="mt-1 w-full rounded border p-2" /></label>
          <label className="block text-sm">Vigencia<input name="validity" defaultValue={p.validity} className="mt-1 w-full rounded border p-2" /></label>
          <label className="block text-sm">Canal<input name="channel" defaultValue={p.channel} className="mt-1 w-full rounded border p-2" /></label>
        </div>
        <label className="block text-sm">Ubicación<input name="officeAddress" defaultValue={p.officeAddress} className="mt-1 w-full rounded border p-2" /></label>

        <div className="border-t pt-4">
          <h2 className="font-semibold mb-2">Requisitos (edición rápida)</h2>
          <div className="space-y-3">
            {p.requirements.map(r => (
              <div key={r.id} className="rounded border p-3">
                <p className="text-xs text-slate-500">{r.code} · {r.documentType}</p>
                <input name={`req_${r.id}_name`} defaultValue={r.name} className="mt-1 w-full rounded border p-2 text-sm" />
                <input name={`req_${r.id}_desc`} defaultValue={r.description} className="mt-1 w-full rounded border p-2 text-sm" />
              </div>
            ))}
          </div>
        </div>

        <button className="rounded bg-blue-700 px-4 py-2 text-white">Guardar y publicar versión</button>
      </form>
    </div>
  );
}
