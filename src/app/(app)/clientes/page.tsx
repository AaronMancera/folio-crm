import Link from "next/link";
import { ClientList, SearchBox } from "@/components/lists";
import { searchPattern } from "@/lib/labels";
import { createClient } from "@/lib/supabase";

export default async function Clients({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q?.toString().trim() ?? "";
  const supabase = await createClient();
  let query = supabase.from("clients").select("*").order("name");
  if (q) query = query.ilike("search_text", searchPattern(q));
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (
    <>
      <div className="title"><h1>Clientes</h1><Link href="/clientes/nuevo" className="button">Nuevo cliente</Link></div>
      <SearchBox q={q} placeholder="Buscar por nombre, NIF, correo o teléfono" />
      <section className="card"><ClientList clients={data} /></section>
    </>
  );
}
