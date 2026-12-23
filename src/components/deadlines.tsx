import Link from "next/link";
import { completeDeadline } from "@/lib/ai-actions";
import { formatDate } from "@/lib/labels";
import type { Deadline } from "@/lib/types";

export function DeadlineList({ deadlines }: { deadlines: Deadline[] }) {
  if (!deadlines.length) return <p className="empty">No hay plazos pendientes. Analiza un documento para detectar fechas.</p>;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  return (
    <ul className="list">
      {deadlines.map((d) => (
        <li key={d.id}>
          <Link href={d.matter_id ? `/expedientes/${d.matter_id}` : `/clientes/${d.client_id}`}>{d.title}</Link>
          <span className="meta">{d.clients?.name}</span>
          <span className={`badge ${d.due_on < today ? "vencido" : ""}`}>
            {d.due_on < today ? "Vencido · " : ""}{formatDate(d.due_on)}
          </span>
          <form action={completeDeadline.bind(null, d.id)}><button className="link">Hecho</button></form>
        </li>
      ))}
    </ul>
  );
}
