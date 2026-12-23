import type { AREAS, STATUSES } from "./labels";

export type Client = {
  id: string; name: string; tax_id: string | null; email: string | null;
  phone: string | null; address: string | null; notes: string | null;
};
export type Matter = {
  id: string; client_id: string; reference: string; title: string;
  area: keyof typeof AREAS; status: keyof typeof STATUSES;
  court: string | null; case_number: string | null; description: string | null; opened_on: string;
};
export type Doc = {
  id: string; client_id: string; matter_id: string | null; name: string;
  storage_path: string; size_bytes: number; created_at: string;
};
