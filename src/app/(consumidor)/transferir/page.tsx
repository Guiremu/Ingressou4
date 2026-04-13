"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatarCPF, validarCPF } from "@/lib/utils";

function TransferirFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ingressoId = searchParams.get("ingresso");
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [nome, setNome] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState(false);

  async function handleTransferir(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!nome.trim()) {
      setErro("Informe o nome do novo titular.");
      return;
    }

    const cpfLimpo = cpf.replace(/\D/g, "");
    if (!validarCPF(cpfLimpo)) {
      setErro("CPF inválido.");
      return;
    }

    if (!ingressoId) {
      setErro("Ingresso não especificado.");
      return;
    }

    setCarregando(true);

    // Atualizar titular do ingresso
    const { error } = await supabase
      .from("ingressos")
      .update({
        nome_titular: nome.trim(),
        cpf_titular: cpfLimpo,
      })
      .eq("id", ingressoId);

    if (error) {
      setErro(error.message);
      setCarregando(false);
      return;
    }

    // Somente a atualização de 'nome_titular' e 'cpf_titular' é mantida
    // A propriedade sistêmica do ingresso do usuário permanece com quem comprou.

    setSucesso(true);
    setCarregando(false);
  }

  if (sucesso) {
    return (
      <div className="container" style={{ maxWidth: "500px", paddingTop: "var(--espaco-2xl)", paddingBottom: "var(--espaco-3xl)" }}>
        <div className="card" style={{ textAlign: "center" }}>
          <div className="card-corpo" style={{ padding: "var(--espaco-2xl)" }}>
            <div style={{ fontSize: "4rem", marginBottom: "var(--espaco-md)" }}>✅</div>
            <h3 style={{ marginBottom: "var(--espaco-sm)" }}>Ingresso Transferido!</h3>
            <p className="texto-secundario" style={{ marginBottom: "var(--espaco-xl)" }}>
              O titular do ingresso foi atualizado para <strong>{nome}</strong>.
            </p>
            <button className="btn btn-primario btn-full" onClick={() => router.push("/meus-ingressos")}>
              Voltar aos Meus Ingressos
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: "500px", paddingTop: "var(--espaco-xl)", paddingBottom: "var(--espaco-3xl)" }}>
      <Link href="/meus-ingressos" className="btn btn-fantasma btn-sm" style={{ marginBottom: "var(--espaco-lg)" }}>
        ← Voltar
      </Link>

      <h2 style={{ marginBottom: "var(--espaco-xs)" }}>Transferir Ingresso</h2>
      <p className="texto-secundario texto-pequeno" style={{ marginBottom: "var(--espaco-xl)" }}>
        Informe os dados do novo titular
      </p>

      <form className="auth-form" onSubmit={handleTransferir}>
        <div className="card" style={{ marginBottom: "var(--espaco-lg)" }}>
          <div className="card-corpo flex-col gap-md">
            <div className="form-grupo">
              <label className="form-label">Nome Completo do Novo Titular *</label>
              <input
                type="text"
                className="form-input"
                placeholder="Nome completo"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>

            <div className="form-grupo">
              <label className="form-label">CPF do Novo Titular *</label>
              <input
                type="text"
                className="form-input"
                placeholder="000.000.000-00"
                value={cpf}
                maxLength={14}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "").slice(0, 11);
                  setCpf(val.length > 0 ? formatarCPF(val) : "");
                }}
                required
              />
            </div>

          </div>
        </div>

        {erro && (
          <div className="form-erro" style={{ background: "var(--cor-erro-bg)", padding: "var(--espaco-sm) var(--espaco-md)", borderRadius: "var(--raio-md)", marginBottom: "var(--espaco-md)" }}>
            {erro}
          </div>
        )}

        <button type="submit" className="btn btn-primario btn-full btn-lg" disabled={carregando}>
          {carregando ? <><span className="loading-spinner" /> Transferindo...</> : "Transferir Ingresso"}
        </button>
      </form>
    </div>
  );
}

export default function TransferirIngressoPage() {
  return (
    <Suspense
      fallback={
        <div className="loading-page">
          <div className="loading-spinner loading-spinner-lg" />
        </div>
      }
    >
      <TransferirFormInner />
    </Suspense>
  );
}
