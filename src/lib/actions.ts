"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AREAS, STATUSES } from "./labels";
import { createClient } from "./supabase";

export type FormState = { error?: string; values?: Record<string, string> };

// React vacía el formulario al terminar la acción; si hay error devolvemos lo escrito.
const fail = (form: FormData, error: string): FormState => {
  const values = Object.fromEntries(form) as Record<string, string>;
  delete values.password;
  return { error, values };
};

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim() || null;

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: text(form, "email") ?? "",
    password: String(form.get("password") ?? ""),
  });
  if (error) return fail(form, "El correo o la contraseña no son correctos.");
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function saveClient(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  const values = {
    name: text(form, "name"), tax_id: text(form, "tax_id"), email: text(form, "email"),
    phone: text(form, "phone"), address: text(form, "address"), notes: text(form, "notes"),
  };
  if (!values.name) return fail(form, "Escribe el nombre del cliente.");
  const supabase = await createClient();
  const query = id
    ? supabase.from("clients").update(values).eq("id", id)
    : supabase.from("clients").insert(values);
  const { data, error } = await query.select("id").single();
  if (error) return fail(form, "No se ha podido guardar. Inténtalo de nuevo.");
  revalidatePath("/", "layout");
  redirect(`/clientes/${data.id}`);
}

export async function saveMatter(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  const area = String(form.get("area"));
  const status = String(form.get("status"));
  const values = {
    client_id: text(form, "client_id"), reference: text(form, "reference"), title: text(form, "title"),
    area: area in AREAS ? area : "otro", status: status in STATUSES ? status : "abierto",
    court: text(form, "court"), case_number: text(form, "case_number"),
    description: text(form, "description"), opened_on: text(form, "opened_on") ?? undefined,
  };
  if (!values.client_id || !values.reference || !values.title)
    return fail(form, "Cliente, referencia y título son obligatorios.");
  const supabase = await createClient();
  // El cliente de un expediente existente no se cambia: sus documentos cuelgan de él.
  const { client_id, ...editable } = values;
  const query = id
    ? supabase.from("matters").update(editable).eq("id", id)
    : supabase.from("matters").insert(values);
  const { data, error } = await query.select("id").single();
  if (error)
    return fail(form, error.code === "23505" ? "Ya existe un expediente con esa referencia." : "No se ha podido guardar. Inténtalo de nuevo.");
  revalidatePath("/", "layout");
  redirect(`/expedientes/${data.id}`);
}

export async function deleteDocument(id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("documents").delete().eq("id", id).select("storage_path").single();
  if (data) await supabase.storage.from("documents").remove([data.storage_path]);
  revalidatePath("/", "layout");
}
