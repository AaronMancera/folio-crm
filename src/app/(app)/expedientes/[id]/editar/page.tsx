import { notFound } from "next/navigation";
import { MatterForm } from "@/components/forms";
import { createClient } from "@/lib/supabase";

export default async function EditMatter({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: matter }, clients] = await Promise.all([
    supabase.from("matters").select("*").eq("id", id).maybeSingle(),
    supabase.from("clients").select("id, name").order("name"),
  ]);
  if (!matter) notFound();
  if (clients.error) throw new Error(clients.error.message);
  return <><h1>Editar expediente</h1><MatterForm matter={matter} clients={clients.data} /></>;
}
