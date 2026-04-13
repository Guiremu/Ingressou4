"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatarMoeda, formatarCPF, validarCPF } from "@/lib/utils";
import { processarCheckoutMock, confirmarPixMock } from "./actions";

interface Lote {
  id: string;
  nome: string;
  descricao: string | null;
  preco: number;
  quantidade_total: number;
  quantidade_vendida: number | null;
  ativo: boolean | null;
}

interface CheckoutFormProps {
  evento: { id: string; titulo: string };
  lote: Lote;
  lotes: Lote[];
  perfilNome: string;
  perfilCpf: string;
  orgNome: string;
}

type Etapa = "titular" | "pagamento" | "pix" | "sucesso";

export default function CheckoutForm({
  evento,
  lote,
  lotes,
  perfilNome,
  perfilCpf,
  orgNome,
}: CheckoutFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [etapa, setEtapa] = useState<Etapa>("titular");
  const [quantidade, setQuantidade] = useState(1);
  const [loteSelecionado, setLoteSelecionado] = useState(lote);

  // Dados dos titulares (1 por ingresso)
  const [titulares, setTitulares] = useState<Array<{ nome: string; cpf: string }>>([
    { nome: perfilNome, cpf: perfilCpf ? formatarCPF(perfilCpf) : "" },
  ]);

  const [metodoPagamento, setMetodoPagamento] = useState<"pix" | "cartao">("pix");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  // Dados do PIX (retornados pela Edge Function)
  const [pixData, setPixData] = useState<{
    pix_copia_cola: string;
    expiracao: string;
    pedido_id: string;
  } | null>(null);

  // Dados de sucesso
  const [sucessoData, setSucessoData] = useState<{
    pedido_id: string;
    ingressos: number;
  } | null>(null);

  const valorTotal = loteSelecionado.preco * quantidade;

  function handleQuantidadeChange(novaQtd: number) {
    setQuantidade(novaQtd);
    // Ajustar array de titulares
    const novos = [...titulares];
    while (novos.length < novaQtd) {
      novos.push({ nome: "", cpf: "" });
    }
    setTitulares(novos.slice(0, novaQtd));
  }

  function handleTitularChange(index: number, field: "nome" | "cpf", value: string) {
    const novos = [...titulares];
    if (field === "cpf") {
      const limpo = value.replace(/\D/g, "").slice(0, 11);
      novos[index].cpf = limpo.length > 0 ? formatarCPF(limpo) : "";
    } else {
      novos[index].nome = value;
    }
    setTitulares(novos);
  }

  function validarTitulares(): boolean {
    for (let i = 0; i < titulares.length; i++) {
      if (!titulares[i].nome.trim()) {
        setErro(`Preencha o nome do titular do ingresso ${i + 1}.`);
        return false;
      }
      const cpfLimpo = titulares[i].cpf.replace(/\D/g, "");
      if (!validarCPF(cpfLimpo)) {
        setErro(`CPF inválido no ingresso ${i + 1}.`);
        return false;
      }
    }
    return true;
  }

  async function handleProsseguirPagamento() {
    setErro("");
    if (!validarTitulares()) return;
    setEtapa("pagamento");
  }

  async function handleFinalizar() {
    setErro("");
    setCarregando(true);

    try {
      const payload = {
        evento_id: evento.id,
        metodo_pagamento: metodoPagamento,
        itens: titulares.map((t) => ({
          lote_id: loteSelecionado.id,
          quantidade: 1,
          nome_titular: t.nome.trim(),
          cpf_titular: t.cpf.replace(/\D/g, ""),
        })),
      };

      const data = await processarCheckoutMock(payload);

      if (!data.sucesso) {
        setErro(data.erro || "Erro ao processar pedido mock.");
        setCarregando(false);
        return;
      }

      if (metodoPagamento === "pix") {
        setPixData({
          pix_copia_cola: "00020126580014BR.GOV.BCB.PIX0136-mock-fake5204...",
          expiracao: new Date(Date.now() + 30 * 60000).toISOString(),
          pedido_id: data.pedido_id!,
        });
        setEtapa("pix");
      } else {
        setSucessoData({
          pedido_id: data.pedido_id!,
          ingressos: quantidade,
        });
        setEtapa("sucesso");
      }
    } catch (err) {
      setErro("Erro de conexão. Tente novamente.");
    }

    setCarregando(false);
  }

  async function handleConfirmarPix() {
    if (!pixData) return;
    setCarregando(true);
    setErro("");

    try {
      const payloadItens = titulares.map((t) => ({
        lote_id: loteSelecionado.id,
        quantidade: 1,
        nome_titular: t.nome.trim(),
        cpf_titular: t.cpf.replace(/\D/g, ""),
      }));
      
      const data = await confirmarPixMock(pixData.pedido_id, evento.id, payloadItens);

      if (!data.sucesso) {
        setErro(data.erro || "Erro ao confirmar simulador.");
        setCarregando(false);
        return;
      }

      setSucessoData({
        pedido_id: pixData.pedido_id,
        ingressos: quantidade,
      });
      setEtapa("sucesso");
    } catch {
      setErro("Erro de conexão mock.");
    }

    setCarregando(false);
  }

  const maxIngressos = Math.min(
    loteSelecionado.quantidade_total - (loteSelecionado.quantidade_vendida || 0),
    5
  );

  // ==================== ETAPA: SUCESSO ====================
  if (etapa === "sucesso" && sucessoData) {
    return (
      <div className="card" style={{ textAlign: "center" }}>
        <div className="card-corpo" style={{ padding: "var(--espaco-2xl)" }}>
          <div style={{ fontSize: "4rem", marginBottom: "var(--espaco-md)" }}>🎉</div>
          <h3 style={{ marginBottom: "var(--espaco-sm)" }}>Compra Confirmada!</h3>
          <p className="texto-secundario" style={{ marginBottom: "var(--espaco-lg)" }}>
            {sucessoData.ingressos} ingresso(s) gerado(s) para <strong>{evento.titulo}</strong>.
          </p>
          <p className="texto-terciario texto-xs" style={{ marginBottom: "var(--espaco-xl)" }}>
            Pedido #{sucessoData.pedido_id.slice(0, 8)}
          </p>
          <div style={{ display: "flex", gap: "var(--espaco-md)", justifyContent: "center", flexWrap: "wrap" }}>
            <button
              className="btn btn-primario btn-lg"
              onClick={() => router.push("/meus-ingressos")}
            >
              🎫 Ver Meus Ingressos
            </button>
            <button
              className="btn btn-secundario"
              onClick={() => router.push("/")}
            >
              Explorar Mais Eventos
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== ETAPA: PIX ====================
  if (etapa === "pix" && pixData) {
    const expira = new Date(pixData.expiracao);
    const minutosRestantes = Math.max(0, Math.round((expira.getTime() - Date.now()) / 60000));

    return (
      <div className="card">
        <div className="card-header">
          <h4>💠 Pagamento via PIX</h4>
        </div>
        <div className="card-corpo" style={{ textAlign: "center" }}>
          <p className="texto-secundario" style={{ marginBottom: "var(--espaco-lg)" }}>
            Copie o código abaixo e pague no app do seu banco
          </p>

          {/* QR Code visual simulado */}
          <div
            style={{
              width: "200px",
              height: "200px",
              margin: "0 auto var(--espaco-lg)",
              background: "white",
              borderRadius: "var(--raio-lg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "var(--espaco-md)",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                background: `repeating-conic-gradient(#000 0% 25%, #fff 0% 50%) 50% / 12px 12px`,
                borderRadius: "var(--raio-sm)",
              }}
            />
          </div>

          {/* Valor */}
          <p style={{ fontSize: "2rem", fontWeight: 800, color: "var(--cor-sucesso)", marginBottom: "var(--espaco-sm)" }}>
            {formatarMoeda(valorTotal)}
          </p>
          <p className="texto-terciario texto-xs" style={{ marginBottom: "var(--espaco-lg)" }}>
            ⏱️ Expira em {minutosRestantes} minutos
          </p>

          {/* PIX Copia e Cola */}
          <div
            style={{
              background: "var(--cor-fundo-input)",
              border: "1px solid var(--cor-borda)",
              borderRadius: "var(--raio-md)",
              padding: "var(--espaco-md)",
              marginBottom: "var(--espaco-lg)",
              wordBreak: "break-all",
              fontSize: "0.75rem",
              fontFamily: "monospace",
              color: "var(--cor-texto-secundario)",
              maxHeight: "80px",
              overflow: "hidden",
            }}
          >
            {pixData.pix_copia_cola}
          </div>

          <button
            className="btn btn-secundario btn-full"
            onClick={() => {
              navigator.clipboard.writeText(pixData.pix_copia_cola);
            }}
            style={{ marginBottom: "var(--espaco-lg)" }}
          >
            📋 Copiar Código PIX
          </button>

          <hr className="divider" />

          {/* Botão de simulação */}
          <p className="texto-terciario texto-xs" style={{ marginBottom: "var(--espaco-md)" }}>
            🧪 Ambiente de Testes — Simule o pagamento
          </p>
          <button
            className="btn btn-sucesso btn-full btn-lg"
            onClick={handleConfirmarPix}
            disabled={carregando}
          >
            {carregando ? (
              <>
                <span className="loading-spinner" /> Confirmando...
              </>
            ) : (
              "✅ Simular Pagamento PIX"
            )}
          </button>

          {erro && (
            <div
              className="form-erro"
              style={{
                background: "var(--cor-erro-bg)",
                padding: "var(--espaco-sm) var(--espaco-md)",
                borderRadius: "var(--raio-md)",
                marginTop: "var(--espaco-md)",
              }}
            >
              {erro}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== ETAPA: PAGAMENTO ====================
  if (etapa === "pagamento") {
    return (
      <>
        {/* Resumo */}
        <div className="card" style={{ marginBottom: "var(--espaco-lg)" }}>
          <div className="card-header">
            <h4>Resumo do Pedido</h4>
          </div>
          <div className="card-corpo">
            <div className="flex-between" style={{ marginBottom: "var(--espaco-sm)" }}>
              <span>{loteSelecionado.nome} × {quantidade}</span>
              <span style={{ fontWeight: 700 }}>{formatarMoeda(valorTotal)}</span>
            </div>
            <div className="flex-between texto-xs texto-terciario">
              <span>Organizado por {orgNome}</span>
            </div>
            <hr className="divider" />
            <div className="flex-between">
              <strong>Total</strong>
              <strong style={{ fontSize: "1.25rem", color: "var(--cor-sucesso)" }}>
                {formatarMoeda(valorTotal)}
              </strong>
            </div>
          </div>
        </div>

        {/* Método de Pagamento */}
        <div className="card" style={{ marginBottom: "var(--espaco-lg)" }}>
          <div className="card-header">
            <h4>Método de Pagamento</h4>
          </div>
          <div className="card-corpo flex-col gap-md">
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "var(--espaco-md)",
                padding: "var(--espaco-md)",
                border: `2px solid ${metodoPagamento === "pix" ? "var(--cor-primaria)" : "var(--cor-borda)"}`,
                borderRadius: "var(--raio-md)",
                cursor: "pointer",
                transition: "border-color 0.2s",
              }}
            >
              <input
                type="radio"
                name="pagamento"
                checked={metodoPagamento === "pix"}
                onChange={() => setMetodoPagamento("pix")}
                style={{ accentColor: "var(--cor-primaria)" }}
              />
              <div>
                <p style={{ fontWeight: 600 }}>💠 PIX</p>
                <p className="texto-xs texto-terciario">Pagamento instantâneo via QR Code</p>
              </div>
            </label>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "var(--espaco-md)",
                padding: "var(--espaco-md)",
                border: `2px solid ${metodoPagamento === "cartao" ? "var(--cor-primaria)" : "var(--cor-borda)"}`,
                borderRadius: "var(--raio-md)",
                cursor: "pointer",
                transition: "border-color 0.2s",
              }}
            >
              <input
                type="radio"
                name="pagamento"
                checked={metodoPagamento === "cartao"}
                onChange={() => setMetodoPagamento("cartao")}
                style={{ accentColor: "var(--cor-primaria)" }}
              />
              <div>
                <p style={{ fontWeight: 600 }}>💳 Cartão de Crédito</p>
                <p className="texto-xs texto-terciario">Aprovação imediata (simulado)</p>
              </div>
            </label>
          </div>
        </div>

        {erro && (
          <div
            className="form-erro"
            style={{
              background: "var(--cor-erro-bg)",
              padding: "var(--espaco-sm) var(--espaco-md)",
              borderRadius: "var(--raio-md)",
              marginBottom: "var(--espaco-md)",
            }}
          >
            {erro}
          </div>
        )}

        <div style={{ display: "flex", gap: "var(--espaco-md)", flexWrap: "wrap" }}>
          <button
            className="btn btn-fantasma"
            onClick={() => setEtapa("titular")}
          >
            ← Voltar
          </button>
          <button
            className="btn btn-primario btn-lg"
            onClick={handleFinalizar}
            disabled={carregando}
            style={{ flex: 1 }}
          >
            {carregando ? (
              <>
                <span className="loading-spinner" /> Processando...
              </>
            ) : (
              `Pagar ${formatarMoeda(valorTotal)}`
            )}
          </button>
        </div>
      </>
    );
  }

  // ==================== ETAPA: DADOS DO TITULAR ====================
  return (
    <>
      {/* Seleção de lote e quantidade */}
      <div className="card" style={{ marginBottom: "var(--espaco-lg)" }}>
        <div className="card-header">
          <h4>Selecione seu Ingresso</h4>
        </div>
        <div className="card-corpo flex-col gap-md">
          {/* Lotes disponíveis */}
          {lotes.map((l) => {
            const restantes = l.quantidade_total - (l.quantidade_vendida || 0);
            return (
              <label
                key={l.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "var(--espaco-md)",
                  padding: "var(--espaco-md)",
                  border: `2px solid ${loteSelecionado.id === l.id ? "var(--cor-primaria)" : "var(--cor-borda)"}`,
                  borderRadius: "var(--raio-md)",
                  cursor: "pointer",
                  transition: "border-color 0.2s",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "var(--espaco-sm)" }}>
                  <input
                    type="radio"
                    name="lote"
                    checked={loteSelecionado.id === l.id}
                    onChange={() => {
                      setLoteSelecionado(l);
                      handleQuantidadeChange(Math.min(quantidade, Math.min(restantes, 5)));
                    }}
                    style={{ accentColor: "var(--cor-primaria)" }}
                  />
                  <div>
                    <p style={{ fontWeight: 600 }}>{l.nome}</p>
                    {l.descricao && <p className="texto-xs texto-terciario">{l.descricao}</p>}
                    <p className="texto-xs texto-terciario">{restantes} disponíveis</p>
                  </div>
                </div>
                <p style={{ fontWeight: 800, fontSize: "1.125rem", color: "var(--cor-sucesso)" }}>
                  {formatarMoeda(l.preco)}
                </p>
              </label>
            );
          })}

          {/* Quantidade */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontWeight: 600 }}>Quantidade:</span>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--espaco-sm)" }}>
              <button
                className="btn btn-secundario btn-icon"
                onClick={() => handleQuantidadeChange(Math.max(1, quantidade - 1))}
                disabled={quantidade <= 1}
              >
                −
              </button>
              <span style={{ fontWeight: 800, fontSize: "1.25rem", width: "2rem", textAlign: "center" }}>
                {quantidade}
              </span>
              <button
                className="btn btn-secundario btn-icon"
                onClick={() => handleQuantidadeChange(Math.min(maxIngressos, quantidade + 1))}
                disabled={quantidade >= maxIngressos}
              >
                +
              </button>
            </div>
          </div>

          <hr className="divider" style={{ margin: "var(--espaco-xs) 0" }} />
          <div className="flex-between">
            <strong>Total</strong>
            <strong style={{ fontSize: "1.25rem", color: "var(--cor-sucesso)" }}>
              {formatarMoeda(valorTotal)}
            </strong>
          </div>
        </div>
      </div>

      {/* Dados dos titulares */}
      <div className="card" style={{ marginBottom: "var(--espaco-lg)" }}>
        <div className="card-header">
          <h4>Dados do{quantidade > 1 ? "s" : ""} Titular{quantidade > 1 ? "es" : ""}</h4>
        </div>
        <div className="card-corpo flex-col gap-lg">
          {titulares.map((titular, i) => (
            <div key={i} className="flex-col gap-md">
              {quantidade > 1 && (
                <p className="texto-xs texto-terciario" style={{ fontWeight: 600 }}>
                  Ingresso {i + 1} de {quantidade}
                </p>
              )}
              <div
                className="grid-responsivo"
                style={{ gridTemplateColumns: "1fr 1fr" }}
              >
                <div className="form-grupo">
                  <label className="form-label">Nome Completo *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Nome do titular"
                    value={titular.nome}
                    onChange={(e) => handleTitularChange(i, "nome", e.target.value)}
                  />
                </div>
                <div className="form-grupo">
                  <label className="form-label">CPF *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="000.000.000-00"
                    value={titular.cpf}
                    maxLength={14}
                    onChange={(e) => handleTitularChange(i, "cpf", e.target.value)}
                  />
                </div>
              </div>
              {i < titulares.length - 1 && <hr className="divider" style={{ margin: 0 }} />}
            </div>
          ))}
        </div>
      </div>

      {erro && (
        <div
          className="form-erro"
          style={{
            background: "var(--cor-erro-bg)",
            padding: "var(--espaco-sm) var(--espaco-md)",
            borderRadius: "var(--raio-md)",
            marginBottom: "var(--espaco-md)",
          }}
        >
          {erro}
        </div>
      )}

      <button
        className="btn btn-primario btn-full btn-lg"
        onClick={handleProsseguirPagamento}
      >
        Escolher Pagamento →
      </button>
    </>
  );
}
