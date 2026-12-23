import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Folio · Gestión para despachos" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body>{children}</body></html>;
}
