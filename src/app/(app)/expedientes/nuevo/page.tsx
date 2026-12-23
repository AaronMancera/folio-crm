import { MatterForm } from "@/components/forms";
import { createClient } from "@/lib/supabase";

export default async function NewMatter({ searchParams }: { searchParams: Promise<{ cliente?: string }> }) {
  const { cliente } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("clients").select("id, name").order("name");
  if (error) throw new Error(error.message);
  return <><h1>Nuevo expediente</h1><MatterForm clients={data} clientId={cliente} /></>;
}
