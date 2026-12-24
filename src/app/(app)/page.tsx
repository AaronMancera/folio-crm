import Link from "next/link";
import { DeadlineList } from "@/components/deadlines";
import { DocumentList } from "@/components/documents";
import { ClientList, MatterList, SearchBox } from "@/components/lists";
import { searchPattern } from "@/lib/labels";
import { createClient } from "@/lib/supabase";

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q?.toString().trim() ?? "";
  const supabase = await createClient();
  let clients = supabase.from("clients").select("*").order("created_at", { ascending: false }).limit(q ? 20 : 5);
  let matters = supabase.from("matters").select("*, clients(name)").order("created_at", { ascending: false }).limit(q ? 20 : 5);
  let documents = supabase.from("documents").select("*").order("created_at", { ascending: false }).limit(q ? 20 : 5);
  if (q) {
    const pattern = searchPattern(q);
    clients = clients.ilike("search_text", pattern);
    matters = matters.ilike("search_text", pattern);
    documents = documents.ilike("search_text", pattern);
  }
  const [c, m, d, p] = await Promise.all([
    clients, matters, documents,
    supabase.from("deadlines").select("*, clients(name)").eq("done", false).order("due_on").limit(10),
  ]);
  if (c.error || m.error || d.error || p.error) throw new Error("No se han podido cargar los datos.");

  return (
    <>
      <div className="title">
        <h1>{q ? `Resultados para «${q}»` : "¿Qué estás buscando?"}</h1>
        <div className="row">
          <Link href="/clientes/nuevo" className="button">Nuevo cliente</Link>
          <Link href="/expedientes/nuevo" className="button secondary">Nuevo expediente</Link>
        </div>
      </div>
      <SearchBox q={q} placeholder="Nombre, NIF, teléfono, referencia, autos o documento" />
      {!q && <section className="card"><h2>Próximos plazos</h2><DeadlineList deadlines={p.data ?? []} empty="No hay plazos pendientes. Añádelos desde un expediente o analiza un documento." /></section>}
      <section className="card"><h2>{q ? "Clientes" : "Últimos clientes"}</h2><ClientList clients={c.data} /></section>
      <section className="card"><h2>{q ? "Expedientes" : "Últimos expedientes"}</h2><MatterList matters={m.data} /></section>
      <section className="card"><h2>{q ? "Documentos" : "Últimos documentos"}</h2><DocumentList documents={d.data} /></section>
    </>
  );
}
