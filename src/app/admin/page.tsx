import { prisma } from "@/lib/prisma";
import { getAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  const procedures = await prisma.procedure.findMany({ include: { institution: true, versions: { orderBy: { version: "desc" }, take: 1 } }, orderBy: { name: "asc" } });
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 style={{fontSize:"2rem",margin:0}}>Backoffice</h1>
          <p className="muted">Sesión: {admin.email}</p>
        </div>
        <form action="/api/admin/logout" method="post">
          <button className="btn-secondary">Cerrar sesión</button>
        </form>
      </div>
      <div className="card" style={{padding:"1.25rem"}}>
        <h2 style={{marginTop:0,marginBottom:"0.75rem",fontSize:"1.1rem"}}>Trámites</h2>
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b"><th className="py-2">Trámite</th><th>Institución</th><th>Versión</th><th></th></tr></thead>
          <tbody>
            {procedures.map(p => (
              <tr key={p.id} className="border-b">
                <td className="py-2">{p.name}</td>
                <td>{p.institution.name}</td>
                <td>{p.versions[0]?.version ? `v${p.versions[0].version}` : "sin versión"}</td>
                <td><Link style={{color:"var(--ink)",textDecoration:"underline"}} href={`/admin/procedures/${p.id}`}>Editar</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{fontSize:"0.9rem"}}>MVP: edita datos del trámite y publica una nueva versión. Los cambios se reflejan en la vista pública.</p>
    </div>
  );
}
