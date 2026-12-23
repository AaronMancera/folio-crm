import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";

/** Abre un documento con un enlace firmado que caduca en un minuto. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: doc } = await supabase.from("documents").select("storage_path").eq("id", id).maybeSingle();
  if (!doc) notFound();
  const { data } = await supabase.storage.from("documents").createSignedUrl(doc.storage_path, 60);
  if (!data) notFound();
  redirect(data.signedUrl);
}
