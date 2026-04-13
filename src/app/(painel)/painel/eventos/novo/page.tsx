"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { gerarSlug } from "@/lib/utils";
import { CATEGORIAS_EVENTO, ESTADOS_BR } from "@/lib/constants";

export default function NovoEventoPage() {
  const router = useRouter();
  const supabase = createClient();

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState("");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [localNome, setLocalNome] = useState("");
  const [localEndereco, setLocalEndereco] = useState("");
  const [localCidade, setLocalCidade] = useState("");
  const [localEstado, setLocalEstado] = useState("");
  const [aceitaPix, setAceitaPix] = useState(true);
  const [aceitaCartao, setAceitaCartao] = useState(true);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!titulo.trim() || !dataInicio) {
      setErro("Título e data de início são obrigatórios.");
      return;
    }

    setCarregando(true);

    // Buscar organizadora do usuário
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const orgAtivaIdMatch = document.cookie.match(/(?:^|;\s*)ingressou_org_ativa=([^;]*)/);
    const currOrgA = orgAtivaIdMatch ? decodeURIComponent(orgAtivaIdMatch[1]) : null;

    let query = supabase
      .from("membros_organizadora")
      .select("organizadora_id, cargo")
      .eq("usuario_id", user.id)
      .eq("ativo", true);
      
    if (currOrgA) query = query.eq("organizadora_id", currOrgA);

    const { data: membro } = await query.limit(1).single();

    if (!membro) {
      setErro("Você precisa ser master de uma organizadora.");
      setCarregando(false);
      return;
    }

    const { error } = await supabase.from("eventos").insert({
      organizadora_id: membro.organizadora_id,
      titulo: titulo.trim(),
      slug: gerarSlug(titulo),
      descricao: descricao || null,
      categoria: categoria || null,
      data_inicio: new Date(dataInicio).toISOString(),
      data_fim: dataFim ? new Date(dataFim).toISOString() : null,
      local_nome: localNome || null,
      local_endereco: localEndereco || null,
      local_cidade: localCidade || null,
      local_estado: localEstado || null,
      aceita_pix: aceitaPix,
      aceita_cartao: aceitaCartao,
      status: "rascunho",
    });

    if (error) {
      setErro(error.message);
      setCarregando(false);
      return;
    }

    router.push("/painel/eventos");
    router.refresh();
  }

  return (
    <div style={{ maxWidth: "700px" }}>
      <Link
        href="/painel/eventos"
        className="btn btn-fantasma btn-sm"
        style={{ marginBottom: "var(--espaco-lg)" }}
      >
        ← Voltar
      </Link>

      <h2 style={{ marginBottom: "var(--espaco-xs)" }}>Novo Evento</h2>
      <p
        className="texto-secundario texto-pequeno"
        style={{ marginBottom: "var(--espaco-xl)" }}
      >
        Preencha as informações do evento. Você poderá adicionar os lotes
        depois.
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-grupo">
          <label htmlFor="titulo" className="form-label">
            Título do Evento *
          </label>
          <input
            id="titulo"
            type="text"
            className="form-input"
            placeholder="Ex: Festival de Verão 2026"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            required
          />
        </div>

        <div className="form-grupo">
          <label htmlFor="descricao" className="form-label">
            Descrição
          </label>
          <textarea
            id="descricao"
            className="form-textarea"
            placeholder="Descreva o evento em detalhes..."
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          />
        </div>

        <div className="form-grupo">
          <label htmlFor="categoria" className="form-label">
            Categoria
          </label>
          <select
            id="categoria"
            className="form-select"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
          >
            <option value="">Selecione...</option>
            {CATEGORIAS_EVENTO.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.emoji} {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div
          className="grid-responsivo"
          style={{
            gridTemplateColumns: "1fr 1fr",
          }}
        >
          <div className="form-grupo">
            <label htmlFor="dataInicio" className="form-label">
              Data e Hora de Início *
            </label>
            <input
              id="dataInicio"
              type="datetime-local"
              className="form-input"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              required
            />
          </div>
          <div className="form-grupo">
            <label htmlFor="dataFim" className="form-label">
              Data e Hora de Término
            </label>
            <input
              id="dataFim"
              type="datetime-local"
              className="form-input"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
            />
          </div>
        </div>

        <hr className="divider" />
        <h4>Local do Evento</h4>

        <div className="form-grupo">
          <label htmlFor="localNome" className="form-label">
            Nome do Local
          </label>
          <input
            id="localNome"
            type="text"
            className="form-input"
            placeholder="Ex: Arena Multi Eventos"
            value={localNome}
            onChange={(e) => setLocalNome(e.target.value)}
          />
        </div>

        <div className="form-grupo">
          <label htmlFor="localEndereco" className="form-label">
            Endereço
          </label>
          <input
            id="localEndereco"
            type="text"
            className="form-input"
            placeholder="Rua, número, bairro"
            value={localEndereco}
            onChange={(e) => setLocalEndereco(e.target.value)}
          />
        </div>

        <div
          className="grid-responsivo"
          style={{
            gridTemplateColumns: "1fr 120px",
          }}
        >
          <div className="form-grupo">
            <label htmlFor="localCidade" className="form-label">
              Cidade
            </label>
            <input
              id="localCidade"
              type="text"
              className="form-input"
              placeholder="Ex: São Paulo"
              value={localCidade}
              onChange={(e) => setLocalCidade(e.target.value)}
            />
          </div>
          <div className="form-grupo">
            <label htmlFor="localEstado" className="form-label">
              Estado
            </label>
            <select
              id="localEstado"
              className="form-select"
              value={localEstado}
              onChange={(e) => setLocalEstado(e.target.value)}
            >
              <option value="">UF</option>
              {ESTADOS_BR.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </div>
        </div>

        <hr className="divider" />
        <h4>Métodos de Pagamento</h4>

        <div style={{ display: "flex", gap: "var(--espaco-lg)" }}>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--espaco-sm)",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={aceitaPix}
              onChange={(e) => setAceitaPix(e.target.checked)}
            />
            <span>PIX</span>
          </label>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--espaco-sm)",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={aceitaCartao}
              onChange={(e) => setAceitaCartao(e.target.checked)}
            />
            <span>Cartão de Crédito</span>
          </label>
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
              <span className="loading-spinner" /> Criando...
            </>
          ) : (
            "Criar Evento"
          )}
        </button>
      </form>
    </div>
  );
}
