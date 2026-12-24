import { notFound } from "next/navigation";
import { EditDeadline } from "@/components/deadline-forms";
import { createClient } from "@/lib/supabase";

export default async function EditDeadlinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("deadlines").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const back = data.matter_id ? `/expedientes/${data.matter_id}` : `/clientes/${data.client_id}`;
  return <><h1>Editar plazo</h1><EditDeadline id={id} title={data.title} dueOn={data.due_on} back={back} /></>;
}
