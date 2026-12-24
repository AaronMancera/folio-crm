"use client";

import { useActionState, useState } from "react";
import { createPortalLink, revokePortalLink, savePortalNote, type LinkState } from "@/lib/portal-actions";
import { formatDate } from "@/lib/labels";

export function PortalAccess({ clientId, expiresAt }: { clientId: string; expiresAt: string | null }) {
  const [state, create, pending] = useActionState<LinkState>(createPortalLink.bind(null, clientId), {});
  const [copied, setCopied] = useState("");
  // La hora de caducidad llega del servidor; si ya pasó, el enlace no sirve.
  const [now] = useState(() => Date.now());
  const active = !!expiresAt && new Date(expiresAt).getTime() > now;
  const url = active && state.path && typeof window !== "undefined" ? window.location.origin + state.path : "";

  return (
    <section className="card">
      <h2>Portal del cliente</h2>
      <p className="meta">
        {active ? `Enlace activo hasta el ${formatDate(expiresAt)}.` : "El cliente no tiene ningún enlace activo."}
        {" "}Verá el estado de sus asuntos y solo los documentos que compartas.
      </p>
      {url && (
        <>
          <label>Cópialo ahora: no se volverá a mostrar<input readOnly value={url} onFocus={(e) => e.target.select()} /></label>
          <div className="row">
            <button type="button" onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(url))}>
              {copied === url ? "Copiado" : "Copiar enlace"}
            </button>
            <a href={url} target="_blank" rel="noreferrer">Ver como el cliente</a>
          </div>
        </>
      )}
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <div className="row">
        <form action={create}>
          <button className="secondary" disabled={pending}>{active ? "Generar otro (anula el anterior)" : "Crear enlace"}</button>
        </form>
        {active && (
          <form action={revokePortalLink.bind(null, clientId)}
            onSubmit={(e) => { if (!confirm("El cliente dejará de poder entrar. ¿Anular el enlace?")) e.preventDefault(); }}>
            <button className="link danger">Anular enlace</button>
          </form>
        )}
      </div>
    </section>
  );
}

export function PortalNote({ matterId, note }: { matterId: string; note: string | null }) {
  return (
    <form action={savePortalNote.bind(null, matterId)} className="card stack">
      <label>Mensaje para el cliente (visible en su portal)
        <textarea key={note} name="note" rows={3} maxLength={2000} defaultValue={note ?? ""} placeholder="Cómo va su asunto, en palabras sencillas" />
      </label>
      <div><button className="secondary">Publicar mensaje</button></div>
    </form>
  );
}
