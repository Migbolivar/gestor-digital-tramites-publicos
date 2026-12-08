"use client";
import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { evaluateRequirements, ReqRow, RuleRow } from "@/lib/rules";

type Proc = { id: string; slug: string; name: string; requirements: ReqRow[]; questions: any[]; rules: RuleRow[] };
type Doc = { documentType: string; status: string; issuer: string };

export default function ChecklistPage() {
  const params = useParams<{ slug: string }>();
  const sp = useSearchParams();
  const answers = useMemo(() => { try { return JSON.parse(sp.get("answers") || "{}"); } catch { return {}; } }, [sp]);
  const [proc, setProc] = useState<Proc | null>(null);
  const [nationalId, setNationalId] = useState("V-12345678");
  const [docs, setDocs] = useState<Doc[]>([]);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [uploads, setUploads] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetch(`/api/procedures/${params.slug}`).then(r=>r.json()).then(setProc); }, [params.slug]);

  const applicable = useMemo(() => proc ? evaluateRequirements(proc.requirements, proc.rules, answers) : [], [proc, answers]);

  const items = useMemo(() => applicable.map(r => {
    const match = docs.find(d => d.documentType === r.documentType && d.status === "VALIDATED");
    return { ...r, validatedBy: match?.issuer || null };
  }), [applicable, docs]);

  async function consultInterop() {
    setMsg("");
    const r = await fetch(`/api/interop/citizen/${encodeURIComponent(nationalId)}/documents`);
    const d = await r.json();
    setDocs(d.documents || []);
    setMsg(d.documents?.length ? `Se encontraron ${d.documents.length} documento(s) validado(s).` : "No se encontraron documentos validados; trae los recaudos indicados.");
  }

  async function onUpload(reqId: string, file: File) {
    const fd = new FormData(); fd.append("file", file);
    const r = await fetch("/api/uploads", { method: "POST", body: fd });
    const d = await r.json();
    if (!r.ok) { alert(d.error || "Error al subir"); return; }
    setUploads(u => ({ ...u, [reqId]: d.filePath }));
  }

  async function generate() {
    if (!proc) return;
    setLoading(true);
    const payload = {
      procedureId: proc.id,
      nationalId,
      answers,
      items: items.map(it => ({
        requirementId: it.id,
        status: it.validatedBy ? "VALIDATED_BY_STATE" : (uploads[it.id] ? "UPLOADED" : (checked[it.id] ? "READY" : "PENDING")),
        uploaded: !!uploads[it.id],
        filePath: uploads[it.id] || null,
        source: it.validatedBy || null,
      })),
    };
    const r = await fetch("/api/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const d = await r.json();
    setResult(d);
    setLoading(false);
  }

  if (!proc) return <p>Cargando...</p>;

  return (
    <div className="space-y-6">
      <Link href={`/tramites/${proc.slug}/caso?answers=${encodeURIComponent(JSON.stringify(answers))}`} className="text-sm text-blue-700 hover:underline">← Volver a mi caso</Link>
      <h1 className="text-2xl font-bold">Checklist: {proc.name}</h1>

      <section className="rounded-lg border bg-white p-4 space-y-3">
        <h2 className="font-semibold">Cero duplicidad (interoperabilidad simulada)</h2>
        <div className="flex gap-2 flex-wrap">
          <input value={nationalId} onChange={e=>setNationalId(e.target.value)} className="rounded border p-2" placeholder="ID ciudadano (ej. V-12345678)" />
          <button onClick={consultInterop} className="rounded bg-slate-800 px-3 py-2 text-white">Consultar documentos validados</button>
        </div>
        {msg && <p className="text-sm text-slate-700">{msg}</p>}
        <p className="text-xs text-slate-500">Prueba: V-12345678 (tiene documentos validados) / V-87654321 (sin registros).</p>
      </section>

      <section className="rounded-lg border bg-white p-4">
        <h2 className="font-semibold mb-3">Requisitos para tu caso</h2>
        <ul className="space-y-3">
          {items.map(it => (
            <li key={it.id} className={`rounded border p-3 ${it.validatedBy ? "bg-green-50 border-green-300" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{it.name}</p>
                  <p className="text-sm text-slate-600">{it.description}</p>
                </div>
                {it.validatedBy ? (
                  <span className="rounded bg-green-700 px-2 py-1 text-xs text-white">✅ Validado por {it.validatedBy} — no consignar</span>
                ) : (
                  <span className="rounded bg-amber-100 px-2 py-1 text-xs text-amber-800">Pendiente</span>
                )}
              </div>
              {!it.validatedBy && (
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                  <label className="flex items-center gap-2"><input type="checkbox" checked={!!checked[it.id]} onChange={e=>setChecked(c=>({...c,[it.id]:e.target.checked}))} /> Ya lo tengo</label>
                  <label className="flex items-center gap-2">Pre-cargar:
                    <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>{const f=e.target.files?.[0]; if(f) onUpload(it.id,f);}} />
                  </label>
                  {uploads[it.id] && <span className="text-green-700">Archivo cargado ✓</span>}
                </div>
              )}
            </li>
          ))}
        </ul>
        <button onClick={generate} disabled={loading} className="mt-4 rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50">
          {loading ? "Generando..." : "Generar comprobante (QR/PDF)"}
        </button>
      </section>

      {result?.verifyCode && (
        <section className="rounded-lg border bg-green-50 p-4 space-y-2">
          <h2 className="font-semibold text-green-800">Comprobante generado</h2>
          <p>ID de verificación: <span className="font-mono">{result.verifyCode}</span></p>
          <div className="flex gap-3 flex-wrap">
            <a className="rounded bg-blue-700 px-3 py-2 text-white" href={`/api/verify/${result.verifyCode}?format=pdf`} target="_blank">Descargar PDF</a>
            <Link className="rounded border px-3 py-2" href={`/verify/${result.verifyCode}`}>Ver página de verificación</Link>
          </div>
          {result.qrDataUrl && <img src={result.qrDataUrl} alt="QR verificación" className="h-40 w-40 border bg-white p-2" />}
        </section>
      )}
    </div>
  );
}
