"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "./supabase";

export type LinkState = { path?: string; error?: string };

const DAYS = 30;

/** Crea (o sustituye) el enlace del cliente. Solo se puede ver en este momento. */
export async function createPortalLink(clientId: string, _: LinkState): Promise<LinkState> {
  const token = randomBytes(32).toString("base64url");
  const supabase = await createClient();
  const { error } = await supabase.from("portal_links").upsert({
    client_id: clientId,
    token_hash: createHash("sha256").update(token).digest("hex"),
    expires_at: new Date(Date.now() + DAYS * 86_400_000).toISOString(),
  });
  if (error) return { error: "No se ha podido crear el enlace." };
  revalidatePath(`/clientes/${clientId}`);
  return { path: `/portal/${token}` };
}

export async function revokePortalLink(clientId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("portal_links").delete().eq("client_id", clientId);
  if (error) throw new Error(error.message);
  revalidatePath(`/clientes/${clientId}`);
}

export async function setShared(documentId: string, shared: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from("documents").update({ shared }).eq("id", documentId);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function savePortalNote(matterId: string, form: FormData) {
  const supabase = await createClient();
  const portal_note = String(form.get("note") ?? "").trim().slice(0, 2000) || null;
  const { error } = await supabase.from("matters").update({ portal_note }).eq("id", matterId);
  if (error) throw new Error(error.message);
  revalidatePath(`/expedientes/${matterId}`);
}
