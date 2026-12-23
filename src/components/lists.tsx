import Link from "next/link";
import { AREAS, STATUSES } from "@/lib/labels";
import type { Client, Matter } from "@/lib/types";

export function ClientList({ clients }: { clients: Client[] }) {
  if (!clients.length) return <p className="empty">No hay clientes.</p>;
  return (
    <ul className="list">
      {clients.map((c) => (
        <li key={c.id}>
          <Link href={`/clientes/${c.id}`}>{c.name}</Link>
          <span className="meta">{[c.tax_id, c.phone, c.email].filter(Boolean).join(" · ")}</span>
        </li>
      ))}
    </ul>
  );
}

export function MatterList({ matters }: { matters: (Matter & { clients?: { name: string } | null })[] }) {
  if (!matters.length) return <p className="empty">No hay expedientes.</p>;
  return (
    <ul className="list">
      {matters.map((m) => (
        <li key={m.id}>
          <Link href={`/expedientes/${m.id}`}>{m.reference} · {m.title}</Link>
          <span className="meta">{[m.clients?.name, AREAS[m.area]].filter(Boolean).join(" · ")}</span>
          <span className={`badge ${m.status}`}>{STATUSES[m.status]}</span>
        </li>
      ))}
    </ul>
  );
}

export function SearchBox({ q, placeholder }: { q: string; placeholder: string }) {
  return (
    <form className="row search" role="search">
      <input key={q} name="q" type="search" defaultValue={q} placeholder={placeholder} aria-label={placeholder} />
      <button className="secondary">Buscar</button>
    </form>
  );
}
