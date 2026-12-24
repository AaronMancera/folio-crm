/**
 * Crea el usuario de prueba y carga datos 100 % ficticios.
 * `npm run seed -- --reset` BORRA todos los datos del usuario de prueba y los vuelve a cargar.
 */
import { createClient } from "@supabase/supabase-js";
import { PDFDocument, StandardFonts } from "pdf-lib";

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: secret, DEMO_EMAIL: email, DEMO_PASSWORD: password } = process.env;
if (!url || !secret || !email || !password || password.length < 10)
  throw new Error("Rellena .env.local (DEMO_PASSWORD de al menos 10 caracteres).");

const db = createClient(url, secret, { auth: { persistSession: false } });

function check<R extends { data: unknown; error: unknown }>({ data, error }: R): NonNullable<R["data"]> {
  if (error) throw error;
  return data as NonNullable<R["data"]>;
}

const { users } = check(await db.auth.admin.listUsers({ perPage: 1000 }));
const owner =
  users.find((u) => u.email === email) ??
  check(await db.auth.admin.createUser({ email, password, email_confirm: true })).user!;

if (process.argv.includes("--reset")) {
  const files = check(await db.from("documents").select("storage_path").eq("owner_id", owner.id));
  if (files.length) check(await db.storage.from("documents").remove(files.map((f) => f.storage_path)));
  for (const table of ["deadlines", "documents", "matters", "clients"]) {
    const { error } = await db.from(table).delete().eq("owner_id", owner.id);
    if (error) throw error;
  }
  console.log("Datos anteriores del usuario de prueba borrados.");
}

const existing = check(await db.from("clients").select("id").eq("owner_id", owner.id).limit(1));
if (existing.length) {
  console.log("El usuario de prueba ya tiene datos. Usa `npm run seed -- --reset` para rehacerlos.");
  process.exit(0);
}

async function pdf(title: string, lines: string[]) {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  page.drawText("DOCUMENTO FICTICIO - SOLO PARA PRUEBAS", { x: 60, y: 790, size: 9, font });
  page.drawText(title, { x: 60, y: 750, size: 16, font });
  lines.forEach((line, i) => page.drawText(line, { x: 60, y: 710 - i * 20, size: 11, font }));
  return doc.save();
}

type Case = {
  client: Record<string, string>;
  matter: Record<string, string>;
  documents: { file: string; lines: string[] }[];
  deadlines: { title: string; due_on: string; done?: boolean }[];
};

const cases: Case[] = [
  {
    client: { name: "Lucía Ejemplo Martín", tax_id: "00000001R", email: "lucia@example.com", phone: "600 000 001", address: "Calle Inventada 1, Sevilla" },
    matter: { reference: "2026/001", title: "Reclamación de cantidad", area: "civil", court: "Juzgado de Primera Instancia n.º 99 de Sevilla", case_number: "1234/2026", description: "Reclamación de 4.800 € por una factura de reforma impagada.", portal_note: "Hemos presentado la demanda. La audiencia previa está señalada para marzo; no necesita hacer nada todavía." },
    documents: [
      { file: "Factura reforma.pdf", lines: ["Factura n.º F-2026-118", "Fecha de emisión: 3 de septiembre de 2026", "Cliente: Lucía Ejemplo Martín", "Concepto: reforma de cocina y baño", "Importe total: 4.800,00 EUR", "Fecha de vencimiento: 3 de octubre de 2026"] },
      { file: "Requerimiento de pago.pdf", lines: ["Sevilla, 2 de noviembre de 2026", "A la atención de Construcciones Supuestas, S.L.", "Se requiere el pago de 4.800,00 EUR en el plazo de diez días.", "En caso contrario se iniciarán acciones judiciales."] },
    ],
    deadlines: [
      { title: "Enviar requerimiento de pago", due_on: "2026-11-02", done: true },
      { title: "Audiencia previa", due_on: "2027-03-11" },
    ],
  },
  {
    client: { name: "Javier Prueba Romero", tax_id: "00000002W", email: "javier@example.com", phone: "600 000 002", address: "Avenida Ficticia 22, Dos Hermanas" },
    matter: { reference: "2026/002", title: "Despido improcedente", area: "laboral", court: "Juzgado de lo Social n.º 99 de Sevilla", case_number: "567/2026", description: "Impugnación del despido comunicado en noviembre." },
    documents: [
      { file: "Carta de despido.pdf", lines: ["Fecha de la carta: 16 de noviembre de 2026", "Trabajador: Javier Prueba Romero", "Empresa: Distribuciones Inventadas, S.A.", "Fecha de efectos: 1 de diciembre de 2026", "Causa alegada: razones organizativas.", "Indemnización ofrecida: 6.150,00 EUR"] },
      { file: "Citacion conciliacion.pdf", lines: ["Centro de mediación (ficticio)", "Se cita a las partes al acto de conciliación", "el día 18 de enero de 2027 a las 10:30 horas."] },
    ],
    deadlines: [
      { title: "Acto de conciliación", due_on: "2027-01-18" },
      { title: "Juicio", due_on: "2027-04-07" },
    ],
  },
  {
    client: { name: "Talleres Imaginarios, S.L.", tax_id: "B00000000", email: "info@example.com", phone: "954 000 000", address: "Polígono Inexistente, nave 3, Sevilla" },
    matter: { reference: "2026/003", title: "Arrendamiento de la nave", area: "mercantil", status: "en_espera", description: "Pendiente de la propuesta del arrendador." },
    documents: [
      { file: "Contrato de arrendamiento.pdf", lines: ["Firmado el 1 de marzo de 2022", "Arrendador: Inmuebles de Mentira, S.L.", "Arrendatario: Talleres Imaginarios, S.L.", "Duración: 5 años, hasta el 28 de febrero de 2027.", "Renta mensual: 1.200,00 EUR.", "Para no renovar hay que avisar con 2 meses de antelación.", "Fianza entregada: 2.400,00 EUR."] },
    ],
    deadlines: [
      { title: "Preaviso de no renovación del arrendamiento", due_on: "2026-12-28" },
      { title: "Fin del contrato de arrendamiento", due_on: "2027-02-28" },
    ],
  },
  {
    client: { name: "Carmen Supuesta Díaz", tax_id: "00000003A", email: "carmen@example.com", phone: "600 000 003", address: "Plaza Imaginada 4, Alcalá de Guadaíra" },
    matter: { reference: "2026/004", title: "Modificación de medidas", area: "familia", status: "cerrado", description: "Acuerdo alcanzado y aprobado." },
    documents: [],
    deadlines: [],
  },
];

for (const item of cases) {
  const owner_id = owner.id;
  const client = check(await db.from("clients").insert({ ...item.client, owner_id }).select("id").single());
  const matter = check(await db.from("matters").insert({ ...item.matter, owner_id, client_id: client.id }).select("id").single());
  const links = { owner_id, client_id: client.id, matter_id: matter.id };
  for (const doc of item.documents) {
    const bytes = await pdf(doc.file.replace(".pdf", ""), doc.lines);
    const path = `${owner_id}/${client.id}/${crypto.randomUUID()}.pdf`;
    check(await db.storage.from("documents").upload(path, bytes, { contentType: "application/pdf" }));
    check(await db.from("documents").insert({ ...links, name: doc.file, shared: doc.file === "Factura reforma.pdf", storage_path: path, size_bytes: bytes.length }).select("id"));
  }
  if (item.deadlines.length)
    check(await db.from("deadlines").insert(item.deadlines.map((d) => ({ done: false, ...d, ...links }))).select("id"));
  console.log("Cargado:", item.client.name);
}
console.log(`Listo. Usuario de prueba: ${email}`);
