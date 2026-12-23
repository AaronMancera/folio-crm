import Link from "next/link";
import { MatterList, SearchBox } from "@/components/lists";
import { searchPattern } from "@/lib/labels";
import { createClient } from "@/lib/supabase";

export default async function Matters({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q?.toString().trim() ?? "";
  const supabase = await createClient();
  let query = supabase.from("matters").select("*, clients(name)").order("opened_on", { ascending: false });
  if (q) query = query.ilike("search_text", searchPattern(q));
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (
    <>
      <div className="title"><h1>Expedientes</h1><Link href="/expedientes/nuevo" className="button">Nuevo expediente</Link></div>
      <SearchBox q={q} placeholder="Buscar por referencia, título, juzgado o autos" />
      <section className="card"><MatterList matters={data} /></section>
    </>
  );
}
