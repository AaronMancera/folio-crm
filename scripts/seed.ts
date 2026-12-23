/** Crea el usuario de prueba y carga datos 100 % ficticios. Se puede ejecutar varias veces. */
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

const existing = check(await db.from("clients").select("id").eq("owner_id", owner.id).limit(1));
if (existing.length) {
  console.log("El usuario de prueba ya tiene datos; no se ha cargado nada.");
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

const cases = [
  {
    client: { name: "Lucía Ejemplo Martín", tax_id: "00000001R", email: "lucia@example.com", phone: "600 000 001", address: "Calle Inventada 1, Sevilla" },
    matter: { reference: "2026/001", title: "Reclamación de cantidad", area: "civil", court: "Juzgado de Primera Instancia n.º 99 de Sevilla", case_number: "1234/2026", description: "Reclamación de 4.800 € por una factura de reforma impagada." },
    file: "Factura reforma.pdf",
    lines: ["Fecha de emisión: 3 de septiembre de 2026", "Importe: 4.800,00 EUR", "Vencimiento: 3 de octubre de 2026", "Cliente: Lucía Ejemplo Martín"],
  },
  {
    client: { name: "Javier Prueba Romero", tax_id: "00000002W", email: "javier@example.com", phone: "600 000 002", address: "Avenida Ficticia 22, Dos Hermanas" },
    matter: { reference: "2026/002", title: "Despido improcedente", area: "laboral", court: "Juzgado de lo Social n.º 99 de Sevilla", case_number: "567/2026", description: "Impugnación del despido comunicado en noviembre." },
    file: "Carta de despido.pdf",
    lines: ["Fecha de la carta: 16 de noviembre de 2026", "Fecha de efectos: 1 de diciembre de 2026", "Trabajador: Javier Prueba Romero", "Causa alegada: razones organizativas."],
  },
  {
    client: { name: "Talleres Imaginarios, S.L.", tax_id: "B00000000", email: "info@example.com", phone: "954 000 000", address: "Polígono Inexistente, nave 3, Sevilla" },
    matter: { reference: "2026/003", title: "Revisión de contrato de arrendamiento", area: "mercantil", status: "en_espera", description: "Pendiente de la propuesta del arrendador." },
    file: "Contrato de arrendamiento.pdf",
    lines: ["Firmado el 1 de marzo de 2022", "Duración: 5 años, hasta el 28 de febrero de 2027", "Renta mensual: 1.200,00 EUR", "Preaviso para no renovar: 2 meses"],
  },
];

for (const item of cases) {
  const owner_id = owner.id;
  const client = check(await db.from("clients").insert({ ...item.client, owner_id }).select("id").single());
  const matter = check(await db.from("matters").insert({ ...item.matter, owner_id, client_id: client.id }).select("id").single());
  const bytes = await pdf(item.file.replace(".pdf", ""), item.lines);
  const path = `${owner_id}/${client.id}/${crypto.randomUUID()}.pdf`;
  check(await db.storage.from("documents").upload(path, bytes, { contentType: "application/pdf" }));
  check(await db.from("documents").insert({ owner_id, client_id: client.id, matter_id: matter.id, name: item.file, storage_path: path, size_bytes: bytes.length }).select("id"));
  console.log("Cargado:", item.client.name);
}
console.log(`Listo. Usuario de prueba: ${email}`);
