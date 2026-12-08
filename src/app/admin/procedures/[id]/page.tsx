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
    const adminUser = await getAdmin();
    if (!adminUser) redirect("/admin/login");
    const name = String(formData.get("name") || "");
    const description = String(formData.get("description") || "");
    const estimatedDays = Number(formData.get("estimatedDays") || 0);
    const cost = Number(formData.get("cost") || 0);
    const validity = String(formData.get("validity") || "");
    const channel = String(formData.get("channel") || "");
    const officeAddress = String(formData.get("officeAddress") || "");
    await prisma.procedure.update({ where: { id: p!.id }, data: { name, description, estimatedDays, cost, validity, channel, officeAddress } });

    for (const r of p!.requirements) {
      const rname = formData.get(`req_${r.id}_name`);
      const rdesc = formData.get(`req_${r.id}_desc`);
      if (typeof rname === "string") {
        await prisma.requirement.update({ where: { id: r.id }, data: { name: rname, description: typeof rdesc === "string" ? rdesc : r.description } });
      }
    }

    const last = await prisma.procedureVersion.findFirst({ where: { procedureId: p!.id }, orderBy: { version: "desc" } });
    const version = (last?.version || 0) + 1;
    const snapshot = await prisma.procedure.findUnique({ where: { id: p!.id }, include: { requirements: true, questions: { include: { options: true } }, rules: true } });
    await prisma.procedureVersion.create({ data: { procedureId: p!.id, version, status: "PUBLISHED", publishedBy: adminUser.email, snapshot: snapshot as any } });

    revalidatePath("/");
    revalidatePath(`/tramites/${p!.slug}`);
    redirect("/admin");
  }

  return (
    <div className="space-y-4">
      <h1 style={{fontSize:"2rem",margin:0}}>Editar trámite</h1>
      <p className="muted">{p.institution.name}</p>
      <form action={save} className="card" style={{padding:"1.25rem",display:"grid",gap:"1rem"}}>
        <label className="label">Nombre<input name="name" defaultValue={p.name} className="input" style={{marginTop:"0.25rem"}} /></label>
        <label className="label">Descripción<textarea name="description" defaultValue={p.description} className="input" style={{marginTop:"0.25rem"}} /></label>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="label">Días estimados<input name="estimatedDays" type="number" defaultValue={p.estimatedDays} className="input" style={{marginTop:"0.25rem"}} /></label>
          <label className="label">Costo<input name="cost" type="number" step="0.01" defaultValue={Number(p.cost)} className="input" style={{marginTop:"0.25rem"}} /></label>
          <label className="label">Vigencia<input name="validity" defaultValue={p.validity} className="input" style={{marginTop:"0.25rem"}} /></label>
          <label className="label">Canal<input name="channel" defaultValue={p.channel} className="input" style={{marginTop:"0.25rem"}} /></label>
        </div>
        <label className="label">Ubicación<input name="officeAddress" defaultValue={p.officeAddress} className="input" style={{marginTop:"0.25rem"}} /></label>

        <div className="border-t pt-4">
          <h2 className="font-semibold mb-2">Requisitos (edición rápida)</h2>
          <div className="space-y-3">
            {p.requirements.map(r => (
              <div key={r.id} className="card" style={{padding:"0.75rem"}}>
                <p className="muted" style={{fontSize:"0.78rem"}}>{r.code} · {r.documentType}</p>
                <input name={`req_${r.id}_name`} defaultValue={r.name} className="input" style={{marginTop:"0.25rem"}} />
                <input name={`req_${r.id}_desc`} defaultValue={r.description} className="input" style={{marginTop:"0.25rem"}} />
              </div>
            ))}
          </div>
        </div>

        <button className="btn-primary">Guardar y publicar versión</button>
      </form>
    </div>
  );
}
