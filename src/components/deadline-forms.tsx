"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { FormState } from "@/lib/actions";
import { addDeadline, deleteDeadline, updateDeadline } from "@/lib/deadline-actions";

export function AddDeadline({ clientId, matterId }: { clientId: string; matterId?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    addDeadline.bind(null, { client_id: clientId, matter_id: matterId ?? null }), {});
  return (
    <form action={action}>
      <div className="grid">
        <label>Qué vence<input name="title" required defaultValue={state.values?.title} placeholder="Contestar la demanda" /></label>
        <label>Fecha<input name="due_on" type="date" required defaultValue={state.values?.due_on} /></label>
      </div>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <p><button disabled={pending}>{pending ? "Guardando…" : "Añadir plazo"}</button></p>
    </form>
  );
}

export function EditDeadline({ id, title, dueOn, back }: { id: string; title: string; dueOn: string; back: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateDeadline.bind(null, id, back), {});
  return (
    <>
      <form action={action} className="card grid">
        <label>Qué vence<input name="title" required defaultValue={state.values?.title ?? title} /></label>
        <label>Fecha<input name="due_on" type="date" required defaultValue={state.values?.due_on ?? dueOn} /></label>
        <div className="full">
          {state.error && <p className="error" role="alert">{state.error}</p>}
          <div className="row">
            <button disabled={pending}>{pending ? "Guardando…" : "Guardar"}</button>
            <Link href={back} className="button secondary">Cancelar</Link>
          </div>
        </div>
      </form>
      <form action={deleteDeadline.bind(null, id, back)}
        onSubmit={(e) => { if (!confirm(`¿Borrar «${title}»? No se puede deshacer.`)) e.preventDefault(); }}>
        <button className="link danger">Borrar plazo</button>
      </form>
    </>
  );
}
