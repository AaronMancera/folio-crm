import { notFound } from "next/navigation";
import { ClientForm } from "@/components/forms";
import { createClient } from "@/lib/supabase";

export default async function EditClient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("clients").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return <><h1>Editar cliente</h1><ClientForm client={data} /></>;
}
