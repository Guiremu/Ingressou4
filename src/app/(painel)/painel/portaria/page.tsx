"use client";

import { useState, useRef, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatarCPF } from "@/lib/utils";
import { Scanner } from "@yudiel/react-qr-scanner";

type ResultadoValidacao = {
  sucesso: boolean;
  mensagem: string;
  ingresso?: {
    nome_titular: string;
    cpf_titular: string;
    lote_nome: string;
    evento_titulo: string;
    status: string;
  };
};

export default function PortariaPage() {
  const supabase = createClient();
  const [codigoManual, setCodigoManual] = useState("");
  const [buscaCpf, setBuscaCpf] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoValidacao | null>(null);
  const [tab, setTab] = useState<"camera" | "scanner" | "manual">("camera");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (tab === "scanner" && inputRef.current) {
      inputRef.current.focus();
    }
  }, [tab]);

  async function validarIngresso(codigo: string) {
    setCarregando(true);
    setResultado(null);

    try {
      // Buscar ingresso pelo código QR
      const { data: ingresso, error } = await supabase
        .from("ingressos")
        .select(
          `
          id, nome_titular, cpf_titular, status, evento_id,
          lotes (nome),
          eventos (titulo, organizadora_id)
        `
        )
        .eq("codigo_qr", codigo.trim())
        .single();

      if (error || !ingresso) {
        setResultado({
          sucesso: false,
          mensagem: "❌ Ingresso não encontrado. Código inválido.",
        });
        setCarregando(false);
        return;
      }

      if (ingresso.status === "utilizado") {
        setResultado({
          sucesso: false,
          mensagem: "⚠️ Este ingresso já foi utilizado!",
          ingresso: {
            nome_titular: ingresso.nome_titular,
            cpf_titular: ingresso.cpf_titular,
            lote_nome: (ingresso.lotes as unknown as { nome: string })?.nome || "",
            evento_titulo: (ingresso.eventos as unknown as { titulo: string })?.titulo || "",
            status: ingresso.status || "",
          },
        });
        setCarregando(false);
        return;
      }

      if (ingresso.status === "cancelado") {
        setResultado({
          sucesso: false,
          mensagem: "🚫 Este ingresso foi cancelado.",
        });
        setCarregando(false);
        return;
      }

      // Marcar como utilizado
      const {
        data: { user },
      } = await supabase.auth.getUser();

      await supabase
        .from("ingressos")
        .update({
          status: "utilizado",
          utilizado_em: new Date().toISOString(),
          validado_por: user?.id,
        })
        .eq("id", ingresso.id);

      // Registrar validação
      if (user) {
        await supabase.from("validacoes").insert({
          ingresso_id: ingresso.id,
          evento_id: ingresso.evento_id,
          validado_por: user.id,
          resultado: "sucesso",
        });
      }

      setResultado({
        sucesso: true,
        mensagem: "✅ Entrada liberada!",
        ingresso: {
          nome_titular: ingresso.nome_titular,
          cpf_titular: ingresso.cpf_titular,
          lote_nome: (ingresso.lotes as unknown as { nome: string })?.nome || "",
          evento_titulo: (ingresso.eventos as unknown as { titulo: string })?.titulo || "",
          status: "utilizado",
        },
      });
    } catch {
      setResultado({
        sucesso: false,
        mensagem: "Erro ao validar ingresso. Tente novamente.",
      });
    }

    setCarregando(false);
  }

  async function buscarPorCpf() {
    setCarregando(true);
    setResultado(null);

    const cpfLimpo = buscaCpf.replace(/\D/g, "");
    if (cpfLimpo.length !== 11) {
      setResultado({ sucesso: false, mensagem: "CPF inválido." });
      setCarregando(false);
      return;
    }

    const { data: ingressos } = await supabase
      .from("ingressos")
      .select(
        `
        id, nome_titular, cpf_titular, status, codigo_qr,
        lotes (nome),
        eventos (titulo)
      `
      )
      .eq("cpf_titular", cpfLimpo)
      .eq("status", "ativo");

    if (!ingressos || ingressos.length === 0) {
      setResultado({
        sucesso: false,
        mensagem: "Nenhum ingresso ativo encontrado para este CPF.",
      });
    } else {
      setResultado({
        sucesso: true,
        mensagem: `${ingressos.length} ingresso(s) encontrado(s). Use o scanner para validar.`,
        ingresso: {
          nome_titular: ingressos[0].nome_titular,
          cpf_titular: ingressos[0].cpf_titular,
          lote_nome: (ingressos[0].lotes as unknown as { nome: string })?.nome || "",
          evento_titulo: (ingressos[0].eventos as unknown as { titulo: string })?.titulo || "",
          status: ingressos[0].status || "",
        },
      });
    }

    setCarregando(false);
  }

  return (
    <div style={{ maxWidth: "600px" }}>
      <h2 style={{ marginBottom: "var(--espaco-xs)" }}>Portaria</h2>
      <p
        className="texto-secundario texto-pequeno"
        style={{ marginBottom: "var(--espaco-xl)" }}
      >
        Valide ingressos na entrada do evento
      </p>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: "var(--espaco-xl)", flexWrap: "wrap", justifyContent: "flex-start", overflowX: "auto" }}>
        <button
          className={`tab ${tab === "camera" ? "ativo" : ""}`}
          onClick={() => setTab("camera")}
        >
          📱 Câmera
        </button>
        <button
          className={`tab ${tab === "scanner" ? "ativo" : ""}`}
          onClick={() => setTab("scanner")}
        >
          📷 Código / Laser
        </button>
        <button
          className={`tab ${tab === "manual" ? "ativo" : ""}`}
          onClick={() => setTab("manual")}
        >
          🔍 Buscar por CPF
        </button>
      </div>

      {tab === "camera" ? (
        <div className="card card-corpo flex-col gap-md" style={{ alignItems: "center" }}>
          {!resultado && !carregando ? (
            <div style={{ width: "100%", maxWidth: "350px", borderRadius: "16px", overflow: "hidden", background: "#000" }}>
              <Scanner
                onScan={(result) => {
                  if (result && result.length > 0) {
                    validarIngresso(result[0].rawValue);
                  }
                }}
              />
            </div>
          ) : (
            <div style={{ padding: "var(--espaco-xl)", textAlign: "center" }}>
              {carregando ? <span className="loading-spinner loading-spinner-lg" /> : "Validação pausada."}
            </div>
          )}
          <p className="texto-terciario texto-xs text-center" style={{ marginTop: "var(--espaco-xs)", textAlign: "center" }}>
            Aponte a câmera para o QR Code do ingresso.
          </p>
        </div>
      ) : tab === "scanner" ? (
        <div className="card card-corpo">
          <p
            className="texto-secundario texto-pequeno"
            style={{ marginBottom: "var(--espaco-md)" }}
          >
            Cole ou digite o código do QR Code do ingresso:
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (codigoManual.trim()) validarIngresso(codigoManual.trim());
            }}
            style={{ display: "flex", gap: "var(--espaco-sm)" }}
          >
            <input
              ref={inputRef}
              type="text"
              className="form-input"
              placeholder="Código do QR Code..."
              value={codigoManual}
              onChange={(e) => setCodigoManual(e.target.value)}
              autoFocus
            />
            <button
              type="submit"
              className="btn btn-primario"
              disabled={carregando || !codigoManual.trim()}
            >
              {carregando ? (
                <span className="loading-spinner" />
              ) : (
                "Validar"
              )}
            </button>
          </form>
        </div>
      ) : (
        <div className="card card-corpo">
          <p
            className="texto-secundario texto-pequeno"
            style={{ marginBottom: "var(--espaco-md)" }}
          >
            Busque ingressos pelo CPF do titular:
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              buscarPorCpf();
            }}
            style={{ display: "flex", gap: "var(--espaco-sm)" }}
          >
            <input
              type="text"
              className="form-input"
              placeholder="000.000.000-00"
              value={buscaCpf}
              onChange={(e) => setBuscaCpf(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-primario"
              disabled={carregando}
            >
              {carregando ? (
                <span className="loading-spinner" />
              ) : (
                "Buscar"
              )}
            </button>
          </form>
        </div>
      )}

      {/* Resultado */}
      {resultado && (
        <div
          className="card"
          style={{
            marginTop: "var(--espaco-lg)",
            borderColor: resultado.sucesso
              ? "var(--cor-sucesso)"
              : "var(--cor-erro)",
            borderWidth: "2px",
          }}
        >
          <div
            className="card-corpo"
            style={{ textAlign: "center" }}
          >
            <p
              style={{
                fontSize: "1.5rem",
                fontWeight: 800,
                marginBottom: "var(--espaco-md)",
                color: resultado.sucesso
                  ? "var(--cor-sucesso)"
                  : "var(--cor-erro)",
              }}
            >
              {resultado.mensagem}
            </p>
            {resultado.ingresso && (
              <div
                style={{
                  textAlign: "left",
                  background: "rgba(255,255,255,0.03)",
                  padding: "var(--espaco-md)",
                  borderRadius: "var(--raio-md)",
                }}
              >
                <p>
                  <strong>Titular:</strong> {resultado.ingresso.nome_titular}
                </p>
                <p>
                  <strong>CPF:</strong>{" "}
                  {formatarCPF(resultado.ingresso.cpf_titular)}
                </p>
                <p>
                  <strong>Evento:</strong> {resultado.ingresso.evento_titulo}
                </p>
                <p>
                  <strong>Lote:</strong> {resultado.ingresso.lote_nome}
                </p>
              </div>
            )}
            <button
              className="btn btn-secundario btn-full"
              style={{ marginTop: "var(--espaco-md)" }}
              onClick={() => {
                setResultado(null);
                setCodigoManual("");
                setBuscaCpf("");
                inputRef.current?.focus();
              }}
            >
              Validar Próximo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
