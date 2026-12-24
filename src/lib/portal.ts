import "server-only";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

/**
 * El cliente no tiene sesión, así que aquí se usa la clave secreta, que se salta RLS:
 * TODA consulta debe filtrar por el owner_id y client_id que devuelve openPortal.
 */
export async function openPortal(token: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false },
  });
  const { data } = await db.from("portal_links").select("client_id, owner_id")
    .eq("token_hash", createHash("sha256").update(token).digest("hex"))
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  return data ? { db, clientId: data.client_id as string, ownerId: data.owner_id as string } : null;
}
