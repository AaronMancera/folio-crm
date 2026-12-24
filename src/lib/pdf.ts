import { extractText, getDocumentProxy } from "unpdf";

export async function pdfText(pdf: Uint8Array) {
  const { text } = await extractText(await getDocumentProxy(pdf), { mergePages: true });
  return text.trim();
}
