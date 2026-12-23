"use client";
 
import Link from "next/link";
import { useActionState, type ComponentProps } from "react";
import { saveClient, saveMatter, signIn, type FormState } from "@/lib/actions";
import { AREAS, STATUSES } from "@/lib/labels";
import type { Client, Matter } from "@/lib/types";
 
function useForm(action: (s: FormState, f: FormData) => Promise<FormState>) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  return { state, formAction, pending, value: (key: string, initial?: string | null) => state.values?.[key] ?? initial ?? "" };
}
 
function Footer({ error, pending, cancel }: { error?: string; pending: boolean; cancel: string }) {
  return (
    <div className="full">
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button disabled={pending}>{pending ? "Guardando…" : "Guardar"}</button>
        <Link href={cancel} className="button secondary">Cancelar</Link>
      </div>
    </div>
  );
}
 
export function LoginForm() {
  const { state, formAction, pending, value } = useForm(signIn);
  return (
    <form action={formAction} className="stack">
      <label>Correo<input name="email" type="email" autoComplete="username" required defaultValue={value("email")} /></label>
      <label>Contraseña<input name="password" type="password" autoComplete="current-password" required /></label>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <button disabled={pending}>{pending ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}
 
export function ClientForm({ client }: { client?: Client }) {
  const { state, formAction, pending, value } = useForm(saveClient.bind(null, client?.id ?? null));
  const field = (name: keyof Client) => ({ name, defaultValue: value(name, client?.[name]) });
  return (
    <form action={formAction} className="card grid">
      <label className="full">Nombre o razón social *<input {...field("name")} required /></label>
      <label>NIF / CIF<input {...field("tax_id")} /></label>
      <label>Teléfono<input {...field("phone")} type="tel" /></label>
      <label>Correo<input {...field("email")} type="email" /></label>
      <label>Dirección<input {...field("address")} /></label>
      <label className="full">Notas<textarea {...field("notes")} rows={4} /></label>
      <Footer error={state.error} pending={pending} cancel={client ? `/clientes/${client.id}` : "/clientes"} />
    </form>
  );
}
 
// La key va aparte (React no admite recibirla dentro de {...props}).
// Sirve para que el <select> conserve la opción elegida si el guardado da error.
function Select(props: ComponentProps<"select">) {
  return <select key={String(props.defaultValue)} {...props} />;
}
 
export function MatterForm({ matter, clients, clientId }: {
  matter?: Matter; clients: { id: string; name: string }[]; clientId?: string;
}) {
  const { state, formAction, pending, value } = useForm(saveMatter.bind(null, matter?.id ?? null));
  const field = (name: keyof Matter, initial = matter?.[name]) => ({ name, defaultValue: value(name, initial) });
  return (
    <form action={formAction} className="card grid">
      <label className="full">Cliente *
        <Select {...field("client_id", matter?.client_id ?? clientId)} required disabled={!!matter}>
          <option value="">Elige un cliente</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        {matter && <input type="hidden" name="client_id" value={matter.client_id} />}
      </label>
      <label>Referencia *<input {...field("reference")} placeholder="2027/001" required /></label>
      <label>Fecha de apertura<input {...field("opened_on")} type="date" /></label>
      <label className="full">Título *<input {...field("title")} placeholder="Reclamación de cantidad" required /></label>
      <label>Área<Select {...field("area", matter?.area ?? "civil")}>
        {Object.entries(AREAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </Select></label>
      <label>Estado<Select {...field("status", matter?.status ?? "abierto")}>
        {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </Select></label>
      <label>Juzgado u organismo<input {...field("court")} /></label>
      <label>N.º de autos<input {...field("case_number")} /></label>
      <label className="full">Descripción<textarea {...field("description")} rows={4} /></label>
      <Footer error={state.error} pending={pending} cancel={matter ? `/expedientes/${matter.id}` : "/expedientes"} />
    </form>
  );
}