import { LoginForm } from "@/components/forms";

export default function Login() {
  return (
    <main className="login">
      <div className="card">
        <h1>Folio</h1>
        <p>Los clientes, expedientes y documentos de tu despacho.</p>
        <LoginForm />
      </div>
    </main>
  );
}
