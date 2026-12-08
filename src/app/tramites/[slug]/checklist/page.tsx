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
  const [uploadError, setUploadError] = useState("");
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
    setUploadError("");
    const fd = new FormData(); fd.append("file", file);
    const r = await fetch("/api/uploads", { method: "POST", body: fd });
    const d = await r.json();
    if (!r.ok) { setUploadError(d.error || "Error al subir el archivo."); return; }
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

  if (!proc) return <p role="status" aria-live="polite">Cargando…</p>;

  return (
    <div className="space-y-6">
      <Link href={`/tramites/${proc.slug}/caso?answers=${encodeURIComponent(JSON.stringify(answers))}`} style={{color:"var(--ink-muted)",fontSize:"0.9rem",textDecoration:"none"}}>← Volver a mi caso</Link>
      <h1 style={{fontSize:"2rem",margin:0}}>Checklist: {proc.name}</h1>

      <section className="card" style={{padding:"1.25rem",display:"grid",gap:"0.75rem"}}>
        <h2 style={{margin:0,fontSize:"1.1rem"}}>Cero duplicidad (interoperabilidad simulada)</h2>
        <div style={{display:"flex",gap:"0.6rem",flexWrap:"wrap"}}>
          <input value={nationalId} onChange={e=>setNationalId(e.target.value)} className="input" style={{maxWidth:320}} placeholder="Ej. V-12345678…" autocomplete="off" name="nationalId" />
          <button type="button" onClick={consultInterop} className="btn-secondary">Consultar documentos validados</button>
        </div>
        <p className="muted" style={{fontSize:"0.9rem"}} aria-live="polite">{msg}</p>
        <p className="muted" style={{fontSize:"0.8rem"}}>Prueba: V-12345678 (tiene documentos validados) / V-87654321 (sin registros).</p>
      </section>

      <section className="card" style={{padding:"1.25rem"}}>
        <h2 style={{marginTop:0,marginBottom:"0.9rem",fontSize:"1.1rem"}}>Requisitos para tu caso</h2>
        <ul style={{listStyle:"none",padding:0,margin:0,display:"grid",gap:"0.75rem"}}>
          {items.map(it => (
            <li key={it.id} className="card" style={{padding:'1rem', background: it.validatedBy ? 'var(--valid-bg)' : '#fff', borderColor: it.validatedBy ? '#b9dbc9' : 'var(--line)'}}>
              <div style={{display:"flex",justifyContent:"space-between",gap:"0.75rem",flexWrap:"wrap"}}>
                <div>
                  <p style={{margin:0,fontWeight:600}}>{it.name}</p>
                  <p className="muted" style={{fontSize:"0.9rem",marginTop:"0.2rem"}}>{it.description}</p>
                </div>
                {it.validatedBy ? (
                  <span className="pill pill-valid">✅ Validado por {it.validatedBy} — no consignar</span>
                ) : (
                  <span className="pill pill-pending">Pendiente</span>
                )}
              </div>
              {!it.validatedBy && (
                <div style={{marginTop:"0.75rem",display:"flex",flexWrap:"wrap",alignItems:"center",gap:"0.75rem 1rem",fontSize:"0.9rem"}}>
                  <label style={{display:"flex",alignItems:"center",gap:"0.4rem"}}><input type="checkbox" checked={!!checked[it.id]} onChange={e=>setChecked(c=>({...c,[it.id]:e.target.checked}))} /> Ya lo tengo</label>
                  <label style={{display:"flex",alignItems:"center",gap:"0.4rem"}}>
                    <span>Pre-cargar archivo</span>
                    <input aria-label={`Pre-cargar archivo para ${it.name}`} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>{const f=e.target.files?.[0]; if(f) onUpload(it.id,f);}} />
                  </label>
                  {uploads[it.id] && <span style={{color:"var(--valid)",fontSize:"0.85rem"}}>Archivo cargado ✓</span>}
                  {uploadError && <span role="alert" style={{color:"var(--danger)",fontSize:"0.85rem"}}>{uploadError}</span>}
                </div>
              )}
            </li>
          ))}
        </ul>
        <button type="button" onClick={generate} disabled={loading} className="btn-primary" style={{marginTop:"1rem"}}>
          {loading ? "Generando…" : "Generar comprobante (QR/PDF)"}
        </button>
      </section>

      {result?.verifyCode && (
        <section className="card" style={{padding:"1.25rem",background:"var(--valid-bg)",borderColor:"#b9dbc9",display:"grid",gap:"0.6rem"}}>
          <h2 style={{margin:0,color:"var(--valid)",fontSize:"1.1rem"}}>Comprobante generado</h2>
          <p>ID de verificación: <span style={{fontFamily:"monospace"}}>{result.verifyCode}</span></p>
          <div style={{display:"flex",gap:"0.75rem",flexWrap:"wrap"}}>
            <a className="btn-primary" style={{textDecoration:"none"}} href={`/api/verify/${result.verifyCode}?format=pdf`} target="_blank">Descargar PDF</a>
            <Link className="btn-secondary" style={{textDecoration:"none"}} href={`/verify/${result.verifyCode}`}>Ver página de verificación</Link>
          </div>
          {result.qrDataUrl && <img src={result.qrDataUrl} alt="QR de verificación del comprobante" width={160} height={160} style={{width:160,height:160,border:"1px solid var(--line)",background:"#fff",padding:8}} />}
        </section>
      )}
    </div>
  );
}
