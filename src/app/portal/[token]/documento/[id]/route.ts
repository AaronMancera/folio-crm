import { notFound, redirect } from "next/navigation";
import { openPortal } from "@/lib/portal";

export async function GET(_: Request, { params }: { params: Promise<{ token: string; id: string }> }) {
  const { token, id } = await params;
  const portal = await openPortal(token);
  if (!portal) notFound();
  const { data: doc } = await portal.db.from("documents").select("storage_path")
    .eq("id", id).eq("client_id", portal.clientId).eq("owner_id", portal.ownerId).eq("shared", true).maybeSingle();
  if (!doc) notFound();
  const { data } = await portal.db.storage.from("documents").createSignedUrl(doc.storage_path, 60);
  if (!data) notFound();
  redirect(data.signedUrl);
}
