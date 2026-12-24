"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { askMatter, type AssistantState } from "@/lib/assistant-actions";

const EXAMPLES = ["Resume en qué punto está el asunto", "¿Qué fechas importantes hay?", "¿Qué importes aparecen en los documentos?"];

export function Assistant({ matterId }: { matterId: string }) {
  const [state, action, pending] = useActionState<AssistantState, FormData>(askMatter.bind(null, matterId), {});
  const [question, setQuestion] = useState("");
  const result = state.result;
  return (
    <section className="card">
      <h2>Pregunta sobre este expediente</h2>
      <p className="meta">La ficha y el texto de los PDF se envían a un servicio externo de IA (Groq). Comprueba siempre la respuesta.</p>
      <div className="row">
        {EXAMPLES.map((e) => <button key={e} type="button" className="secondary" onClick={() => setQuestion(e)}>{e}</button>)}
      </div>
      <form action={action} className="row search">
        <input name="question" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={500} required
          placeholder="Escribe tu pregunta" aria-label="Pregunta" />
        <button disabled={pending}>{pending ? "Leyendo…" : "Preguntar"}</button>
      </form>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {result && !pending && (
        <div aria-live="polite">
          <p className="meta">{state.question}</p>
          <p className="answer">{result.answer}</p>
          {result.sources.length > 0 && (
            <ul className="list">
              {result.sources.map((s, i) => (
                <li key={i}>
                  {result.links[s.document]
                    ? <Link href={result.links[s.document]} prefetch={false} target="_blank">{s.document}</Link>
                    : <span>{s.document}</span>}
                  <span className="meta">«{s.quote}»</span>
                  <span className={`badge ${s.verified ? "" : "vencido"}`}>
                    {s.verified ? "Cita comprobada" : "Cita no encontrada: revísala"}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {result.partial && <p className="meta">Hay mucho texto: la respuesta se basa en los fragmentos más relacionados con la pregunta.</p>}
          {result.skipped.length > 0 && <p className="meta">No se han podido leer: {result.skipped.join(", ")}.</p>}
        </div>
      )}
    </section>
  );
}
