import { DeadlineList } from "@/components/deadlines";
import { createClient } from "@/lib/supabase";

export default async function Deadlines() {
  const supabase = await createClient();
  const base = () => supabase.from("deadlines").select("*, clients(name)");
  const [pending, done] = await Promise.all([
    base().eq("done", false).order("due_on"),
    base().eq("done", true).order("due_on", { ascending: false }).limit(20),
  ]);
  if (pending.error || done.error) throw new Error("No se han podido cargar los plazos.");
  return (
    <>
      <h1>Plazos</h1>
      <p className="meta">Para añadir uno, entra en el expediente o en la ficha del cliente.</p>
      <section className="card"><h2>Pendientes</h2><DeadlineList deadlines={pending.data} /></section>
      <section className="card"><h2>Hechos (últimos 20)</h2><DeadlineList deadlines={done.data} empty="Todavía no hay ninguno." /></section>
    </>
  );
}
