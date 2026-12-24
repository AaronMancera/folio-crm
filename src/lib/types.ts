import type { AREAS, STATUSES } from "./labels";

export type Client = {
  id: string; name: string; tax_id: string | null; email: string | null;
  phone: string | null; address: string | null; notes: string | null;
};
export type Matter = {
  id: string; client_id: string; reference: string; title: string;
  area: keyof typeof AREAS; status: keyof typeof STATUSES;
  court: string | null; case_number: string | null; portal_note: string | null; description: string | null; opened_on: string;
};
export type Doc = {
  id: string; client_id: string; matter_id: string | null; name: string;
  storage_path: string; size_bytes: number; created_at: string; shared: boolean;
  analysis?: Analysis | null;
};
export type Analysis = {
  document_type: string; summary: string;
  dates: { title: string; date: string; quote: string }[];
  client: { tax_id: string; email: string; phone: string; address: string };
};
export type Deadline = {
  id: string; client_id: string; matter_id: string | null; title: string; due_on: string; done: boolean;
  clients?: { name: string } | null;
};
