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

  if (loading) return <p>Cargando...</p>;
  if (!proc || (proc as any).error) return <p>No se encontró el trámite.</p>;

  const answersParam = encodeURIComponent(JSON.stringify(answers));

  return (
    <div className="space-y-6">
      <Link href={`/tramites/${proc.slug}`} className="text-sm text-blue-700 hover:underline">← Volver a la ficha</Link>
      <h1 className="text-2xl font-bold">Mi caso exacto: {proc.name}</h1>
      <p className="text-slate-600">Responde estas preguntas para obtener solo los requisitos que aplican a tu caso.</p>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-4 rounded-lg border bg-white p-4">
          <h2 className="font-semibold">Preguntas</h2>
          {proc.questions.map((q) => (
            <div key={q.id} className="space-y-2">
              <p className="font-medium">{q.text}</p>
              {q.options.map((o) => (
                <label key={o.id} className="flex items-center gap-2 text-sm">
                  <input type="radio" name={q.id} checked={answers[q.id] === o.id} onChange={() => setAnswers(a => ({ ...a, [q.id]: o.id }))} />
                  {o.label}
                </label>
              ))}
            </div>
          ))}
        </section>

        <section className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold">Requisitos para tu caso</h2>
          <ul className="mt-3 space-y-2">
            {applicable.map((r) => (
              <li key={r.id} className="rounded border p-2">
                <p className="font-medium">{r.name}</p>
                <p className="text-sm text-slate-600">{r.description}</p>
              </li>
            ))}
            {applicable.length === 0 && <li className="text-sm text-slate-500">Responde las preguntas para ver requisitos.</li>}
          </ul>
          <Link href={`/tramites/${proc.slug}/checklist?answers=${answersParam}`} className="mt-4 inline-block rounded bg-blue-700 px-4 py-2 text-white">
            Continuar al checklist
          </Link>
        </section>
      </div>
    </div>
  );
}
