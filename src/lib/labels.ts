export const AREAS = {
  civil: "Civil", penal: "Penal", laboral: "Laboral", mercantil: "Mercantil",
  familia: "Familia", administrativo: "Administrativo", otro: "Otro",
} as const;

export const STATUSES = { abierto: "Abierto", en_espera: "En espera", cerrado: "Cerrado" } as const;

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Madrid" });

export const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** Prepara un texto para buscarlo en las columnas search_text: sin tildes y sin comodines. */
export const searchPattern = (q: string) =>
  `%${q.trim().normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[\\%_]/g, "\\$&")}%`;
