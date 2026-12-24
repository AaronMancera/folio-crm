"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "./supabase";
import type { FormState } from "./actions";

function read(form: FormData) {
  const values = { title: String(form.get("title") ?? "").trim(), due_on: String(form.get("due_on") ?? "") };
  const valid = values.title && /^\d{4}-\d{2}-\d{2}$/.test(values.due_on);
  return { values, valid };
}

const fail = (form: FormData, error: string): FormState =>
  ({ error, values: Object.fromEntries(form) as Record<string, string> });

export async function addDeadline(
  scope: { client_id: string; matter_id: string | null }, _: FormState, form: FormData,
): Promise<FormState> {
  const { values, valid } = read(form);
  if (!valid) return fail(form, "Escribe qué vence y en qué fecha.");
  const supabase = await createClient();
  const { error } = await supabase.from("deadlines").insert({ ...scope, ...values });
  if (error) return fail(form, "No se ha podido guardar. Inténtalo de nuevo.");
  revalidatePath("/", "layout");
  return {};
}

export async function updateDeadline(id: string, back: string, _: FormState, form: FormData): Promise<FormState> {
  const { values, valid } = read(form);
  if (!valid) return fail(form, "Escribe qué vence y en qué fecha.");
  const supabase = await createClient();
  const { error } = await supabase.from("deadlines").update(values).eq("id", id).select("id").single();
  if (error) return fail(form, "No se ha podido guardar. Inténtalo de nuevo.");
  revalidatePath("/", "layout");
  redirect(back);
}

export async function setDeadlineDone(id: string, done: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from("deadlines").update({ done }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function deleteDeadline(id: string, back: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("deadlines").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect(back);
}
