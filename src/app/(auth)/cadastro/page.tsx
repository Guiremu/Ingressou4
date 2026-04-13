"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatarCPF, validarCPF } from "@/lib/utils";

export default function CadastroPage() {
  const router = useRouter();
  const supabase = createClient();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    // Validações
    if (!nome.trim() || !email.trim() || !cpf.trim() || !dataNascimento || !senha) {
      setErro("Preencha todos os campos obrigatórios.");
      return;
    }

    const cpfLimpo = cpf.replace(/\D/g, "");
    if (!validarCPF(cpfLimpo)) {
      setErro("CPF inválido. Verifique e tente novamente.");
      return;
    }

    if (senha.length < 6) {
      setErro("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setCarregando(true);

    const { error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: {
        data: {
          nome_completo: nome.trim(),
          cpf: cpfLimpo,
          data_nascimento: dataNascimento,
        },
      },
    });

    if (error) {
      setErro(
        error.message === "User already registered"
          ? "Este e-mail já está cadastrado."
          : error.message
      );
      setCarregando(false);
      return;
    }

    setSucesso(true);
    setCarregando(false);
  }

  if (sucesso) {
    return (
      <div className="auth-container">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "4rem", marginBottom: "var(--espaco-md)" }}>
            ✉️
          </div>
          <h2 className="auth-titulo">Verifique seu e-mail</h2>
          <p
            className="texto-secundario"
            style={{ marginTop: "var(--espaco-sm)", marginBottom: "var(--espaco-xl)" }}
          >
            Enviamos um link de confirmação para <strong>{email}</strong>.
            Clique no link para ativar sua conta.
          </p>
          <Link href="/login" className="btn btn-primario btn-full">
            Ir para Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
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
        <h2 className="auth-titulo">Criar Conta</h2>
        <p className="auth-subtitulo">
          Preencha seus dados para começar
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-grupo">
            <label htmlFor="nome" className="form-label">
              Nome Completo *
            </label>
            <input
              id="nome"
              type="text"
              className="form-input"
              placeholder="Seu nome completo"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </div>

          <div className="form-grupo">
            <label htmlFor="email" className="form-label">
              E-mail *
            </label>
            <input
              id="email"
              type="email"
              className="form-input"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div
            className="grid-responsivo"
            style={{
              gridTemplateColumns: "1fr 1fr",
            }}
          >
            <div className="form-grupo">
              <label htmlFor="cpf" className="form-label">
                CPF *
              </label>
              <input
                id="cpf"
                type="text"
                className="form-input"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "").slice(0, 11);
                  setCpf(val.length > 0 ? formatarCPF(val.padEnd(1, " ").trim()) : "");
                }}
                maxLength={14}
                required
              />
            </div>

            <div className="form-grupo">
              <label htmlFor="nascimento" className="form-label">
                Data de Nascimento *
              </label>
              <input
                id="nascimento"
                type="date"
                className="form-input"
                value={dataNascimento}
                onChange={(e) => setDataNascimento(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-grupo">
            <label htmlFor="senha" className="form-label">
              Senha *
            </label>
            <input
              id="senha"
              type="password"
              className="form-input"
              placeholder="Mínimo 6 caracteres"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <div className="form-grupo">
            <label htmlFor="confirmarSenha" className="form-label">
              Confirmar Senha *
            </label>
            <input
              id="confirmarSenha"
              type="password"
              className="form-input"
              placeholder="Repita a senha"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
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
                <span className="loading-spinner" /> Criando conta...
              </>
            ) : (
              "Criar Minha Conta"
            )}
          </button>
        </form>

        <p className="auth-footer">
          Já tem uma conta?{" "}
          <Link href="/login" style={{ fontWeight: 600 }}>
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
