import Link from "next/link";
import { setDeadlineDone } from "@/lib/deadline-actions";
import { formatDate } from "@/lib/labels";
import type { Deadline } from "@/lib/types";

export function DeadlineList({ deadlines, empty = "No hay plazos pendientes." }: { deadlines: Deadline[]; empty?: string }) {
  if (!deadlines.length) return <p className="empty">{empty}</p>;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  return (
    <ul className="list">
      {deadlines.map((d) => {
        const overdue = !d.done && d.due_on < today;
        return (
          <li key={d.id}>
            <Link href={d.matter_id ? `/expedientes/${d.matter_id}` : `/clientes/${d.client_id}`}>{d.title}</Link>
            <span className="meta">{d.clients?.name}</span>
            <span className={`badge ${d.done ? "cerrado" : overdue ? "vencido" : ""}`}>
              {d.done ? "Hecho · " : overdue ? "Vencido · " : d.due_on === today ? "Hoy · " : ""}{formatDate(d.due_on)}
            </span>
            <Link href={`/plazos/${d.id}`}>Editar</Link>
            <form action={setDeadlineDone.bind(null, d.id, !d.done)}>
              <button className="link">{d.done ? "Reabrir" : "Marcar como hecho"}</button>
            </form>
          </li>
        );
      })}
    </ul>
  );
}
