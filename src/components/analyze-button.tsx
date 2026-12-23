"use client";

import { useActionState } from "react";
import { analyzeDocument, type AnalyzeState } from "@/lib/ai-actions";

export function AnalyzeButton({ id, again }: { id: string; again: boolean }) {
  const [state, action, pending] = useActionState<AnalyzeState>(analyzeDocument.bind(null, id), {});
  return (
    <form action={action}>
      <button className={again ? "secondary" : undefined} disabled={pending}>
        {pending ? "Leyendo el documento… puede tardar un minuto" : again ? "Volver a analizar" : "Analizar con IA"}
      </button>
      {state.error && <p className="error" role="alert">{state.error}</p>}
    </form>
  );
}
