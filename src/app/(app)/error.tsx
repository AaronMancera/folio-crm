"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="card">
      <h1>Algo ha fallado</h1>
      <p>No hemos podido cargar esta página. Comprueba tu conexión y vuelve a intentarlo.</p>
      <button onClick={reset}>Reintentar</button>
    </div>
  );
}
