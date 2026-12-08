"use client";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { evaluateRequirements, ReqRow, RuleRow } from "@/lib/rules";

type Option = { id: string; label: string; code: string };
type Question = { id: string; text: string; code: string; options: Option[] };
type Proc = { id: string; slug: string; name: string; requirements: ReqRow[]; questions: Question[]; rules: RuleRow[] };

export default function CasoPage() {
  const params = useParams<{ slug: string }>();
  const [proc, setProc] = useState<Proc | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/procedures/${params.slug}`).then(r => r.json()).then(d => { setProc(d); setLoading(false); });
  }, [params.slug]);

  const applicable = useMemo(() => {
    if (!proc) return [];
    return evaluateRequirements(proc.requirements, proc.rules, answers);
  }, [proc, answers]);

  if (loading) return <p role="status" aria-live="polite">Cargando…</p>;
  if (!proc || (proc as any).error) return <p role="alert">No se encontró el trámite.</p>;

  const answersParam = encodeURIComponent(JSON.stringify(answers));

  return (
    <div className="space-y-6">
      <Link href={`/tramites/${proc.slug}`} style={{color:"var(--ink-muted)",fontSize:"0.9rem",textDecoration:"none"}}>← Volver a la ficha</Link>
      <h1 style={{fontSize:"2rem",margin:0}}>Mi caso exacto: {proc.name}</h1>
      <p className="muted">Responde estas preguntas para obtener solo los requisitos que aplican a tu caso.</p>

      <div style={{display:"grid",gap:"1.25rem",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))"}}>
        <section className="card" style={{padding:"1.25rem",display:"grid",gap:"1rem"}}>
          <h2 style={{margin:0,fontSize:"1.1rem"}}>Preguntas</h2>
          {proc.questions.map((q) => (
            <div key={q.id} style={{display:"grid",gap:"0.5rem"}}>
              <p style={{margin:0,fontWeight:600}}>{q.text}</p>
              {q.options.map((o) => (
                <label key={o.id} style={{display:"flex",alignItems:"center",gap:"0.5rem",fontSize:"0.92rem"}}>
                  <input type="radio" name={q.id} checked={answers[q.id] === o.id} onChange={() => setAnswers(a => ({ ...a, [q.id]: o.id }))} />
                  {o.label}
                </label>
              ))}
            </div>
          ))}
        </section>

        <section className="card" style={{padding:"1.25rem"}}>
          <h2 style={{margin:0,fontSize:"1.1rem"}}>Requisitos para tu caso</h2>
          <ul style={{marginTop:"0.75rem",listStyle:"none",padding:0,display:"grid",gap:"0.6rem"}}>
            {applicable.map((r) => (
              <li key={r.id} className="card" style={{padding:"0.75rem"}}>
                <p style={{margin:0,fontWeight:600}}>{r.name}</p>
                <p className="muted" style={{fontSize:"0.88rem",marginTop:"0.2rem"}}>{r.description}</p>
              </li>
            ))}
            {applicable.length === 0 && <li className="muted" style={{fontSize:"0.9rem"}}>Responde las preguntas para ver requisitos.</li>}
          </ul>
          <Link href={`/tramites/${proc.slug}/checklist?answers=${answersParam}`} className="btn-primary" style={{marginTop:"1rem",textDecoration:"none",display:"inline-flex"}}>
            Continuar al checklist
          </Link>
        </section>
      </div>
    </div>
  );
}
