"use client";

import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setShared } from "@/lib/portal-actions";
import { deleteDocument } from "@/lib/actions";
import { formatDate, formatSize } from "@/lib/labels";
import type { Doc } from "@/lib/types";

const MAX_BYTES = 20 * 1024 * 1024;

/** Sube directo del navegador a Storage: Vercel limita el cuerpo de las peticiones a 4,5 MB. */
export function Upload({ clientId, matterId }: { clientId: string; matterId?: string }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  async function upload(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.push("/login");
    const failed: string[] = [];
    for (const [i, file] of files.entries()) {
      setStatus(`Subiendo ${i + 1} de ${files.length}: ${file.name}`);
      if (file.size > MAX_BYTES) { failed.push(`${file.name}: supera los 20 MB.`); continue; }
      const extension = file.name.match(/\.[a-z0-9]{1,8}$/i)?.[0].toLowerCase() ?? "";
      const path = `${user.id}/${clientId}/${crypto.randomUUID()}${extension}`;
      const { error } = await supabase.storage.from("documents").upload(path, file);
      if (error) { failed.push(`${file.name}: no se ha podido subir.`); continue; }
      const { error: rowError } = await supabase.from("documents").insert({
        client_id: clientId, matter_id: matterId ?? null,
        name: file.name, storage_path: path, size_bytes: file.size,
      });
      if (rowError) {
        await supabase.storage.from("documents").remove([path]);
        failed.push(`${file.name}: no se ha podido guardar.`);
      }
    }
    input.value = "";
    setStatus("");
    setErrors(failed);
    router.refresh();
  }

  return (
    <div className="upload">
      <label>Añadir documentos (máximo 20 MB cada uno)
        <input type="file" multiple disabled={!!status} onChange={(e) => upload(e.currentTarget)} />
      </label>
      <p role="status">{status}</p>
      {errors.map((e) => <p key={e} className="error" role="alert">{e}</p>)}
    </div>
  );
}

export function DocumentList({ documents }: { documents: Doc[] }) {
  const [pending, startTransition] = useTransition();
  if (!documents.length) return <p className="empty">No hay documentos.</p>;
  return (
    <ul className="list">
      {documents.map((d) => (
        <li key={d.id}>
          <Link href={`/documentos/${d.id}`} prefetch={false} target="_blank">{d.name}</Link>
          <span className="meta">{formatSize(d.size_bytes)} · {formatDate(d.created_at)}</span>
          {/\.pdf$/i.test(d.name) && <Link href={`/documentos/${d.id}/analisis`} prefetch={false}>Analizar con IA</Link>}
          <button className="link" disabled={pending}
            onClick={() => (d.shared || confirm(`El cliente podrá ver «${d.name}» en su portal. ¿Compartir?`)) &&
              startTransition(() => setShared(d.id, !d.shared))}>
            {d.shared ? "Dejar de compartir" : "Compartir con el cliente"}
          </button>
          {d.shared && <span className="badge">En el portal</span>}
          <button className="link danger" disabled={pending}
            onClick={() => confirm(`¿Borrar «${d.name}»? No se puede deshacer.`) && startTransition(() => deleteDocument(d.id))}>
            Borrar
          </button>
        </li>
      ))}
    </ul>
  );
}
