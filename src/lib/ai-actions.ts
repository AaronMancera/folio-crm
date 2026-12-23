"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { analyzePdf, AnalysisError } from "./analyze";
import { createClient } from "./supabase";

export type AnalyzeState = { error?: string };

export async function analyzeDocument(id: string, _: AnalyzeState): Promise<AnalyzeState> {
  const supabase = await createClient();
  const { data: doc } = await supabase.from("documents").select("storage_path, clients(name)").eq("id", id).maybeSingle();
  if (!doc) return { error: "No se ha encontrado el documento." };
  if (!process.env.GROQ_API_KEY) return { error: "La IA no está configurada: falta GROQ_API_KEY." };
  const file = await supabase.storage.from("documents").download(doc.storage_path);
  if (file.error) return { error: "No se ha podido leer el archivo." };
  try {
    const client = doc.clients as unknown as { name: string };
    const analysis = await analyzePdf(new Uint8Array(await file.data.arrayBuffer()), client.name);
    const { error } = await supabase.from("documents").update({ analysis }).eq("id", id);
    if (error) throw error;
  } catch (error) {
    console.error("Error al analizar", error);
    if (error instanceof AnalysisError) return { error: error.message };
    return { error: "No se ha podido analizar el documento. Inténtalo de nuevo o ábrelo y revísalo a mano." };
  }
  revalidatePath(`/documentos/${id}/analisis`);
  return {};
}

const CLIENT_FIELDS = ["tax_id", "email", "phone", "address"] as const;

/** Guarda solo lo que el abogado ha marcado. */
export async function confirmAnalysis(id: string, form: FormData) {
  const supabase = await createClient();
  const { data: doc } = await supabase.from("documents").select("client_id, matter_id").eq("id", id).maybeSingle();
  if (!doc) redirect("/");

  const deadlines = form.getAll("pick").flatMap((i) => {
    const title = String(form.get(`title-${i}`) ?? "").trim();
    const due_on = String(form.get(`date-${i}`) ?? "");
    return title && /^\d{4}-\d{2}-\d{2}$/.test(due_on)
      ? [{ title, due_on, client_id: doc.client_id, matter_id: doc.matter_id, document_id: id }]
      : [];
  });
  if (deadlines.length) {
    const { error } = await supabase.from("deadlines")
      .upsert(deadlines, { onConflict: "document_id,title,due_on", ignoreDuplicates: true });
    if (error) throw new Error(error.message);
  }

  for (const field of CLIENT_FIELDS) {
    const value = String(form.get(`client-${field}`) ?? "").trim();
    if (!value) continue;
    // Nunca se pisa un dato que ya esté en la ficha.
    const { error } = await supabase.from("clients").update({ [field]: value }).eq("id", doc.client_id).is(field, null);
    if (error) throw new Error(error.message);
  }
  revalidatePath("/", "layout");
  redirect(doc.matter_id ? `/expedientes/${doc.matter_id}` : "/");
}

export async function completeDeadline(id: string) {
  const supabase = await createClient();
  await supabase.from("deadlines").update({ done: true }).eq("id", id);
  revalidatePath("/");
}
