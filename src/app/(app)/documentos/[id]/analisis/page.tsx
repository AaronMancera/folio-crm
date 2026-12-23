import Link from "next/link";
import { notFound } from "next/navigation";
import { AnalyzeButton } from "@/components/analyze-button";
import { confirmAnalysis } from "@/lib/ai-actions";
import { createClient } from "@/lib/supabase";
import type { Doc } from "@/lib/types";

export const maxDuration = 60;

const FIELDS = { tax_id: "NIF / CIF", email: "Correo", phone: "Teléfono", address: "Dirección" } as const;

export default async function AnalysisPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("documents").select("*, clients(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const doc = data as Doc & { clients: Record<string, string | null> };
  const analysis = doc.analysis;
  const missing = analysis
    ? (Object.keys(FIELDS) as (keyof typeof FIELDS)[]).filter((f) => analysis.client[f] && !doc.clients[f])
    : [];

  return (
    <>
      <div className="title">
        <h1>{doc.name}</h1>
        <Link href={`/documentos/${id}`} prefetch={false} target="_blank" className="button secondary">Abrir documento</Link>
      </div>
      <p className="meta">Al analizar, el documento se envía a un servicio externo de IA (Groq). Revisa siempre el resultado: la IA puede equivocarse.</p>
      <AnalyzeButton id={id} again={!!analysis} />
      {analysis && (
        <>
          <section className="card">
            <h2>{analysis.document_type}</h2>
            <p>{analysis.summary}</p>
          </section>
          <form action={confirmAnalysis.bind(null, id)} className="card stack">
            <h2>Fechas detectadas</h2>
            {!analysis.dates.length && <p className="empty">No se han encontrado fechas.</p>}
            {analysis.dates.map((d, i) => (
              <fieldset key={`${i}-${d.date}-${d.title}`}>
                <label className="check"><input type="checkbox" name="pick" value={i} />Añadir a plazos</label>
                <div className="grid">
                  <label>Qué vence<input name={`title-${i}`} defaultValue={d.title} /></label>
                  <label>Fecha<input name={`date-${i}`} type="date" defaultValue={d.date} /></label>
                </div>
                <p className="meta">«{d.quote}»</p>
              </fieldset>
            ))}
            {missing.length > 0 && <h2>Datos que faltan en la ficha del cliente</h2>}
            {missing.map((f) => (
              <label key={f} className="check">
                <input type="checkbox" name={`client-${f}`} value={analysis.client[f]} />
                {FIELDS[f]}: {analysis.client[f]}
              </label>
            ))}
            <div><button>Guardar lo marcado</button></div>
          </form>
        </>
      )}
    </>
  );
}
