import Link from "next/link";
import { notFound } from "next/navigation";
import { AddDeadline } from "@/components/deadline-forms";
import { DeadlineList } from "@/components/deadlines";
import { DocumentList, Upload } from "@/components/documents";
import { MatterList } from "@/components/lists";
import { PortalAccess } from "@/components/portal";
import { createClient } from "@/lib/supabase";

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: client }, matters, documents] = await Promise.all([
    supabase.from("clients").select("*").eq("id", id).maybeSingle(),
    supabase.from("matters").select("*").eq("client_id", id).order("opened_on", { ascending: false }),
    supabase.from("documents").select("*").eq("client_id", id).order("created_at", { ascending: false }),
  ]);
  if (!client) notFound();
  if (matters.error || documents.error) throw new Error("No se han podido cargar los datos.");
  const deadlines = await supabase.from("deadlines").select("*").eq("client_id", id).order("done").order("due_on");
  if (deadlines.error) throw new Error(deadlines.error.message);
  const link = await supabase.from("portal_links").select("expires_at").eq("client_id", id).maybeSingle();
  if (link.error) throw new Error(link.error.message);
  return (
    <>
      <div className="title"><h1>{client.name}</h1><Link href={`/clientes/${id}/editar`} className="button secondary">Editar</Link></div>
      <dl className="card grid">
        <div><dt>NIF / CIF</dt><dd>{client.tax_id ?? "—"}</dd></div>
        <div><dt>Teléfono</dt><dd>{client.phone ?? "—"}</dd></div>
        <div><dt>Correo</dt><dd>{client.email ?? "—"}</dd></div>
        <div><dt>Dirección</dt><dd>{client.address ?? "—"}</dd></div>
        {client.notes && <div className="full"><dt>Notas</dt><dd>{client.notes}</dd></div>}
      </dl>
      <PortalAccess clientId={id} expiresAt={link.data?.expires_at ?? null} />
      <section className="card">
        <div className="title"><h2>Expedientes</h2><Link href={`/expedientes/nuevo?cliente=${id}`} className="button">Nuevo expediente</Link></div>
        <MatterList matters={matters.data} />
      </section>
      <section className="card">
        <h2>Plazos</h2>
        <DeadlineList deadlines={deadlines.data} />
        <AddDeadline clientId={id} />
      </section>
      <section className="card">
        <h2>Documentos</h2>
        <Upload clientId={id} />
        <DocumentList documents={documents.data} />
      </section>
    </>
  );
}
