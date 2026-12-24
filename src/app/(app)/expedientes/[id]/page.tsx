import Link from "next/link";
import { notFound } from "next/navigation";
import { PortalNote } from "@/components/portal";
import { Assistant } from "@/components/assistant";
import { AddDeadline } from "@/components/deadline-forms";
import { DeadlineList } from "@/components/deadlines";
import { DocumentList, Upload } from "@/components/documents";
import { AREAS, STATUSES, formatDate } from "@/lib/labels";
import { createClient } from "@/lib/supabase";
import type { Matter } from "@/lib/types";

export const maxDuration = 60;

export default async function MatterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("matters").select("*, clients(name)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const matter = data as Matter & { clients: { name: string } };
  const documents = await supabase.from("documents").select("*").eq("matter_id", id).order("created_at", { ascending: false });
  if (documents.error) throw new Error(documents.error.message);
  const deadlines = await supabase.from("deadlines").select("*").eq("matter_id", id).order("done").order("due_on");
  if (deadlines.error) throw new Error(deadlines.error.message);
  return (
    <>
      <div className="title">
        <h1>{matter.reference} · {matter.title}</h1>
        <Link href={`/expedientes/${id}/editar`} className="button secondary">Editar</Link>
      </div>
      <dl className="card grid">
        <div><dt>Cliente</dt><dd><Link href={`/clientes/${matter.client_id}`}>{matter.clients.name}</Link></dd></div>
        <div><dt>Estado</dt><dd><span className={`badge ${matter.status}`}>{STATUSES[matter.status]}</span></dd></div>
        <div><dt>Área</dt><dd>{AREAS[matter.area]}</dd></div>
        <div><dt>Apertura</dt><dd>{formatDate(matter.opened_on)}</dd></div>
        <div><dt>Juzgado u organismo</dt><dd>{matter.court ?? "—"}</dd></div>
        <div><dt>N.º de autos</dt><dd>{matter.case_number ?? "—"}</dd></div>
        {matter.description && <div className="full"><dt>Descripción</dt><dd>{matter.description}</dd></div>}
      </dl>
      <PortalNote matterId={id} note={matter.portal_note} />
      <Assistant matterId={id} />
      <section className="card">
        <h2>Plazos</h2>
        <DeadlineList deadlines={deadlines.data} />
        <AddDeadline clientId={matter.client_id} matterId={id} />
      </section>
      <section className="card">
        <h2>Documentos</h2>
        <Upload clientId={matter.client_id} matterId={id} />
        <DocumentList documents={documents.data} />
      </section>
    </>
  );
}
