import Link from "next/link";

export default function NotFound() {
  return <main><h1>No encontrado</h1><p>Esa ficha no existe o no tienes acceso.</p><Link href="/">Volver al inicio</Link></main>;
}
