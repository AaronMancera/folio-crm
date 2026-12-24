import Link from "next/link";
import { signOut } from "@/lib/actions";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header>
        <Link href="/" className="brand">Folio</Link>
        <nav>
          <Link href="/">Buscar</Link>
          <Link href="/clientes">Clientes</Link>
          <Link href="/expedientes">Expedientes</Link>
          <Link href="/plazos">Plazos</Link>
        </nav>
        <form action={signOut}><button className="link">Salir</button></form>
      </header>
      <main>{children}</main>
    </>
  );
}
