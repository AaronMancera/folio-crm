"use server";

import { askAssistant, type Answer, type Source } from "./assistant";
import { AIError } from "./groq";
import { AREAS, STATUSES } from "./labels";
import { pdfText } from "./pdf";
import { createClient } from "./supabase";
import type { Matter } from "./types";

export type AssistantState = {
  question?: string; error?: string;
  result?: Answer & { skipped: string[]; links: Record<string, string> };
};

export async function askMatter(matterId: string, _: AssistantState, form: FormData): Promise<AssistantState> {
  const question = String(form.get("question") ?? "").trim().slice(0, 500);
  if (!question) return { error: "Escribe una pregunta." };
  if (!process.env.GROQ_API_KEY) return { question, error: "La IA no está configurada: falta GROQ_API_KEY." };

  // Las consultas pasan por RLS: solo se lee lo que es del usuario.
  const supabase = await createClient();
  const [matter, deadlines, documents] = await Promise.all([
    supabase.from("matters").select("*, clients(name)").eq("id", matterId).maybeSingle(),
    supabase.from("deadlines").select("title, due_on, done").eq("matter_id", matterId).order("due_on"),
    supabase.from("documents").select("id, name, storage_path").eq("matter_id", matterId)
      .order("created_at", { ascending: false }),
  ]);
  if (!matter.data || deadlines.error || documents.error) return { question, error: "No se ha podido leer el expediente." };

  const sources: Source[] = [];
  const links: Record<string, string> = {};
  const skipped: string[] = [];
  for (const [i, doc] of documents.data.entries()) {
    try {
      if (i >= 8 || !/\.pdf$/i.test(doc.name)) throw new Error("no se lee");
      const file = await supabase.storage.from("documents").download(doc.storage_path);
      if (file.error) throw file.error;
      const text = await pdfText(new Uint8Array(await file.data.arrayBuffer()));
      if (!text) throw new Error("sin texto");
      // Dos archivos pueden llamarse igual: se distinguen para poder citarlos.
      const name = links[doc.name] ? `${doc.name} (${i + 1})` : doc.name;
      sources.push({ name, text });
      links[name] = `/documentos/${doc.id}`;
    } catch {
      skipped.push(doc.name);
    }
  }

  const m = matter.data as Matter & { clients: { name: string } };
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  const record = [
    `Hoy: ${today}`, `Cliente: ${m.clients.name}`, `Expediente: ${m.reference} · ${m.title}`,
    `Área: ${AREAS[m.area]}. Estado: ${STATUSES[m.status]}. Apertura: ${m.opened_on}`,
    m.court && `Juzgado: ${m.court}`, m.case_number && `Autos: ${m.case_number}`,
    "Plazos:", ...deadlines.data.map((d) => `- ${d.due_on} ${d.title}${d.done ? " (hecho)" : ""}`),
    m.description && `Descripción: ${m.description}`,
  ].filter(Boolean).join("\n");

  try {
    const answer = await askAssistant(question, record, sources);
    return { question, result: { ...answer, skipped, links } };
  } catch (error) {
    console.error("Error del asistente", error);
    return { question, error: error instanceof AIError ? error.message : "No se ha podido responder. Inténtalo de nuevo." };
  }
}
