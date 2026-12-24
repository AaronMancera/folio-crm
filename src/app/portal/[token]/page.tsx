import type { Metadata } from "next";
import { STATUSES, formatDate } from "@/lib/labels";
import { openPortal } from "@/lib/portal";

export const metadata: Metadata = {
  title: "Portal del cliente", referrer: "no-referrer", robots: { index: false, follow: false },
};

export default async function Portal({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const portal = await openPortal(token);
  if (!portal)
    return <main><h1>Este enlace ya no es válido</h1><p>Pida uno nuevo a su despacho.</p></main>;

  const { db, clientId, ownerId } = portal;
  const [client, matters, documents] = await Promise.all([
    db.from("clients").select("name").eq("id", clientId).eq("owner_id", ownerId).single(),
    // Solo columnas pensadas para el cliente: ni notas internas ni descripción.
    db.from("matters").select("id, reference, title, status, portal_note")
      .eq("client_id", clientId).eq("owner_id", ownerId).order("opened_on", { ascending: false }),
    db.from("documents").select("id, name, matter_id, created_at")
      .eq("client_id", clientId).eq("owner_id", ownerId).eq("shared", true).order("created_at", { ascending: false }),
  ]);
  if (client.error || matters.error || documents.error) throw new Error("No se ha podido cargar el portal.");

  const list = (matterId: string | null) => (
    <ul className="list">
      {documents.data.filter((d) => d.matter_id === matterId).map((d) => (
        <li key={d.id}>
          <a href={`/portal/${token}/documento/${d.id}`} target="_blank" rel="noreferrer">{d.name}</a>
          <span className="meta">{formatDate(d.created_at)}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <main>
      <h1>Hola, {client.data.name}</h1>
      <p className="meta">Este es el estado de sus asuntos. El enlace es personal: no lo comparta.</p>
      {!matters.data.length && <p className="card">Todavía no hay asuntos.</p>}
      {matters.data.map((m) => (
        <section className="card" key={m.id}>
          <div className="title">
            <h2>{m.title}</h2>
            <span className={`badge ${m.status}`}>{STATUSES[m.status as keyof typeof STATUSES]}</span>
          </div>
          <p className="meta">Referencia {m.reference}</p>
          {m.portal_note && <p className="answer">{m.portal_note}</p>}
          {list(m.id)}
        </section>
      ))}
      {documents.data.some((d) => !d.matter_id) && (
        <section className="card"><h2>Otros documentos</h2>{list(null)}</section>
      )}
    </main>
  );
}
