"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const supabase = createClient();

  const [identificador, setIdentificador] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    const email = identificador.trim();

    // Se o identificador parecer um CPF, informar que login por CPF virá em breve
    const cpfLimpo = identificador.replace(/\D/g, "");
    if (cpfLimpo.length === 11 && !identificador.includes("@")) {
      setErro(
        "Login por CPF será disponibilizado em breve. Por enquanto, use seu e-mail."
      );
      setCarregando(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    });

    if (error) {
      setErro(
        error.message === "Invalid login credentials"
          ? "E-mail ou senha incorretos."
          : error.message
      );
      setCarregando(false);
      return;
    }

    router.push(redirect);
    router.refresh();
  }

  return (
    <div className="auth-card">
      <Link
        href="/"
        className="header-logo"
        style={{
          display: "block",
          textAlign: "center",
          marginBottom: "var(--espaco-lg)",
          fontSize: "1.75rem",
        }}
      >
        Ingressou
      </Link>
      <h2 className="auth-titulo">Bem-vindo de volta</h2>
      <p className="auth-subtitulo">
        Entre com seu e-mail ou CPF para continuar
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-grupo">
          <label htmlFor="identificador" className="form-label">
            E-mail ou CPF
          </label>
          <input
            id="identificador"
            type="text"
            className="form-input"
            placeholder="seu@email.com ou 000.000.000-00"
            value={identificador}
            onChange={(e) => setIdentificador(e.target.value)}
            required
            autoFocus
          />
        </div>

        <div className="form-grupo">
          <label htmlFor="senha" className="form-label">
            Senha
          </label>
          <input
            id="senha"
            type="password"
            className="form-input"
            placeholder="Sua senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />
        </div>

        {erro && (
          <div
            className="form-erro"
            style={{
              background: "var(--cor-erro-bg)",
              padding: "var(--espaco-sm) var(--espaco-md)",
              borderRadius: "var(--raio-md)",
            }}
          >
            {erro}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primario btn-full btn-lg"
          disabled={carregando}
        >
          {carregando ? (
            <>
              <span className="loading-spinner" /> Entrando...
            </>
          ) : (
            "Entrar"
          )}
        </button>
      </form>

      <p className="auth-footer">
        Não tem uma conta?{" "}
        <Link href="/cadastro" style={{ fontWeight: 600 }}>
          Cadastrar
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="auth-container">
      <Suspense
        fallback={
          <div className="auth-card flex-center" style={{ minHeight: "400px" }}>
            <span className="loading-spinner loading-spinner-lg" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
