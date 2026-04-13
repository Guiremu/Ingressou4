"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatarMoeda } from "@/lib/utils";
import { CATEGORIAS_EVENTO, ESTADOS_BR } from "@/lib/constants";

interface Lote {
  id: string;
  nome: string;
  descricao: string | null;
  preco: number;
  quantidade_total: number;
  quantidade_vendida: number | null;
  ativo: boolean | null;
  ordem: number | null;
}

interface EditarEventoFormProps {
  evento: {
    id: string;
    titulo: string;
    slug: string;
    descricao: string | null;
    categoria: string | null;
    data_inicio: string;
    data_fim: string | null;
    local_nome: string | null;
    local_endereco: string | null;
    local_cidade: string | null;
    local_estado: string | null;
    status: string;
    aceita_pix: boolean | null;
    aceita_cartao: boolean | null;
    imagem_capa_url?: string | null;
    imagem_card_url?: string | null;
    ingressos_transferiveis: boolean;
  };
  lotes: Lote[];
  orgNome: string;
  isMaster: boolean;
}

export default function EditarEventoForm({
  evento,
  lotes: lotesIniciais,
  orgNome,
  isMaster,
}: EditarEventoFormProps) {
  const router = useRouter();
  const supabase = createClient();

  // State evento
  const [titulo, setTitulo] = useState(evento.titulo);
  const [descricao, setDescricao] = useState(evento.descricao || "");
  const [categoria, setCategoria] = useState(evento.categoria || "");
  const [dataInicio, setDataInicio] = useState(evento.data_inicio.slice(0, 16));
  const [dataFim, setDataFim] = useState(evento.data_fim?.slice(0, 16) || "");
  const [localNome, setLocalNome] = useState(evento.local_nome || "");
  const [localEndereco, setLocalEndereco] = useState(evento.local_endereco || "");
  const [localCidade, setLocalCidade] = useState(evento.local_cidade || "");
  const [localEstado, setLocalEstado] = useState(evento.local_estado || "");
  const [imagemCapaUrl, setImagemCapaUrl] = useState(evento.imagem_capa_url || "");
  const [imagemCardUrl, setImagemCardUrl] = useState(evento.imagem_card_url || "");
  const [transferiveis, setTransferiveis] = useState(evento.ingressos_transferiveis ?? true);
  const [uploadingCapa, setUploadingCapa] = useState(false);
  const [uploadingCard, setUploadingCard] = useState(false);
  const [status, setStatus] = useState(evento.status);

  // State lotes
  const [lotes, setLotes] = useState<Lote[]>(lotesIniciais);
  const [novoLote, setNovoLote] = useState({ nome: "", preco: "", qtd: "", descricao: "" });

  const [tab, setTab] = useState<"dados" | "lotes" | "stats">("dados");
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  async function handleSalvarEvento() {
    setErro("");
    setSucesso("");
    setSalvando(true);

    const { error } = await supabase
      .from("eventos")
      .update({
        titulo: titulo.trim(),
        descricao: descricao || null,
        categoria: categoria || null,
        data_inicio: new Date(dataInicio).toISOString(),
        data_fim: dataFim ? new Date(dataFim).toISOString() : null,
        local_nome: localNome || null,
        local_endereco: localEndereco || null,
        local_cidade: localCidade || null,
        local_estado: localEstado || null,
        imagem_capa_url: imagemCapaUrl || null,
        imagem_card_url: imagemCardUrl || null,
        ingressos_transferiveis: transferiveis,
      } as any)
      .eq("id", evento.id);

    if (error) {
      setErro(error.message);
    } else {
      setSucesso("Evento atualizado com sucesso!");
      router.refresh();
    }
    setSalvando(false);
  }

  async function handleMudarStatus(novoStatus: string) {
    setCarregando(true);
    setErro("");
    const { error } = await supabase
      .from("eventos")
      .update({ status: novoStatus })
      .eq("id", evento.id);

    if (error) {
      setErro(error.message);
    } else {
      setStatus(novoStatus);
      setSucesso(`Evento ${novoStatus === "publicado" ? "publicado" : "despublicado"}!`);
      router.refresh();
    }
    setCarregando(false);
  }

  async function handleUploadCapa(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setErro("");
    setUploadingCapa(true);

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `evento_${evento.id}/capa_${Date.now()}.${ext}`;

    const { data, error } = await supabase.storage
      .from("midias")
      .upload(filePath, file, { cacheControl: "3600", upsert: true });

    if (error) {
       setErro("Falha ao enviar arquivo: " + error.message);
    } else if (data) {
       const urlPath = supabase.storage.from("midias").getPublicUrl(filePath).data.publicUrl;
       setImagemCapaUrl(urlPath);
       setSucesso("Upload da Capa concluído! Salve as alterações.");
    }
    setUploadingCapa(false);
  }

  async function handleUploadCard(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setErro("");
    setUploadingCard(true);

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `evento_${evento.id}/card_${Date.now()}.${ext}`;

    const { data, error } = await supabase.storage
      .from("midias")
      .upload(filePath, file, { cacheControl: "3600", upsert: true });

    if (error) {
       setErro("Falha ao enviar arquivo: " + error.message);
    } else if (data) {
       const urlPath = supabase.storage.from("midias").getPublicUrl(filePath).data.publicUrl;
       setImagemCardUrl(urlPath);
       setSucesso("Upload do Card concluído! Salve as alterações.");
    }
    setUploadingCard(false);
  }

  async function handleAdicionarLote() {
    if (!novoLote.nome || !novoLote.preco || !novoLote.qtd) {
      setErro("Preencha nome, preço e quantidade do lote.");
      return;
    }
    setCarregando(true);
    setErro("");

    const { data, error } = await supabase
      .from("lotes")
      .insert({
        evento_id: evento.id,
        nome: novoLote.nome.trim(),
        descricao: novoLote.descricao || null,
        preco: parseFloat(novoLote.preco),
        quantidade_total: parseInt(novoLote.qtd),
        quantidade_vendida: 0,
        ordem: lotes.length + 1,
        ativo: true,
      })
      .select("*")
      .single();

    if (error) {
      setErro(error.message);
    } else if (data) {
      setLotes([...lotes, data]);
      setNovoLote({ nome: "", preco: "", qtd: "", descricao: "" });
      setSucesso("Lote adicionado!");
    }
    setCarregando(false);
  }

  async function handleToggleLote(loteId: string, ativo: boolean) {
    const { error } = await supabase
      .from("lotes")
      .update({ ativo: !ativo })
      .eq("id", loteId);

    if (!error) {
      setLotes(lotes.map((l) => (l.id === loteId ? { ...l, ativo: !ativo } : l)));
    }
  }

  async function handleRemoverLote(loteId: string) {
    if (!confirm("Tem certeza? Lotes com vendas não podem ser removidos.")) return;
    const { error } = await supabase.from("lotes").delete().eq("id", loteId);
    if (error) {
      setErro(error.message.includes("constraint") ? "Não é possível remover lotes com vendas." : error.message);
    } else {
      setLotes(lotes.filter((l) => l.id !== loteId));
      setSucesso("Lote removido!");
    }
  }

  const totalVendido = lotes.reduce((s, l) => s + (l.quantidade_vendida || 0), 0);
  const totalCapacidade = lotes.reduce((s, l) => s + l.quantidade_total, 0);
  const faturamento = lotes.reduce((s, l) => s + l.preco * (l.quantidade_vendida || 0), 0);

  return (
    <div style={{ maxWidth: "800px" }}>
      <Link href="/painel/eventos" className="btn btn-fantasma btn-sm" style={{ marginBottom: "var(--espaco-lg)" }}>
        ← Voltar
      </Link>

      <div className="flex-between" style={{ marginBottom: "var(--espaco-sm)", flexWrap: "wrap", gap: "var(--espaco-md)" }}>
        <div>
          <h2 style={{ marginBottom: "var(--espaco-xs)" }}>{titulo}</h2>
          <p className="texto-terciario texto-xs">{orgNome}</p>
        </div>
        <div style={{ display: "flex", gap: "var(--espaco-sm)", flexWrap: "wrap" }}>
          <span className={`badge ${status === "publicado" ? "status-sucesso" : status === "rascunho" ? "status-neutro" : "status-aviso"}`}>
            {status}
          </span>
          {isMaster && status === "rascunho" && lotes.length > 0 && (
            <button className="btn btn-sucesso btn-sm" onClick={() => handleMudarStatus("publicado")} disabled={carregando}>
              🚀 Publicar
            </button>
          )}
          {isMaster && status === "publicado" && (
            <button className="btn btn-fantasma btn-sm" onClick={() => handleMudarStatus("rascunho")} disabled={carregando}>
              Despublicar
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: "var(--espaco-xl)" }}>
        <button className={`tab ${tab === "dados" ? "ativo" : ""}`} onClick={() => setTab("dados")}>
          Dados do Evento
        </button>
        <button className={`tab ${tab === "lotes" ? "ativo" : ""}`} onClick={() => setTab("lotes")}>
          Lotes ({lotes.length})
        </button>
        <button className={`tab ${tab === "stats" ? "ativo" : ""}`} onClick={() => setTab("stats")}>
          Vendas
        </button>
      </div>

      {/* Feedback */}
      {erro && (
        <div className="form-erro" style={{ background: "var(--cor-erro-bg)", padding: "var(--espaco-sm) var(--espaco-md)", borderRadius: "var(--raio-md)", marginBottom: "var(--espaco-md)" }}>
          {erro}
        </div>
      )}
      {sucesso && (
        <div style={{ color: "var(--cor-sucesso)", background: "var(--cor-sucesso-bg)", padding: "var(--espaco-sm) var(--espaco-md)", borderRadius: "var(--raio-md)", marginBottom: "var(--espaco-md)", fontSize: "0.875rem" }}>
          ✅ {sucesso}
        </div>
      )}

      {/* ==================== TAB: DADOS ==================== */}
      {tab === "dados" && (
        <form className="auth-form" onSubmit={(e) => { e.preventDefault(); handleSalvarEvento(); }}>
          <div className="form-grupo">
            <label className="form-label">Título *</label>
            <input type="text" className="form-input" value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
          </div>
          <div className="form-grupo">
            <label className="form-label">Descrição</label>
            <textarea className="form-textarea" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
          </div>
          <div className="form-grupo">
            <label className="form-label">Banner de Capa (Opcional)</label>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--espaco-sm)" }}>
              {imagemCapaUrl && (
                <div style={{ width: "100%", height: "135px", borderRadius: "12px", border: "1px solid var(--cor-borda)", background: `url(${imagemCapaUrl}) center/cover` }} />
              )}
              <div>
                <input type="file" accept="image/png, image/jpeg, image/webp" onChange={handleUploadCapa} style={{ display: "none" }} id="upload-evento-capa" />
                <label htmlFor="upload-evento-capa" className="btn btn-secundario btn-sm" style={{ cursor: "pointer", pointerEvents: uploadingCapa ? "none" : "auto", opacity: uploadingCapa ? 0.6 : 1 }}>
                  {uploadingCapa ? "Enviando Imagem..." : "🖼️ Escolher Imagem de Capa do Computador"}
                </label>
                <p className="texto-terciario texto-xs" style={{ marginTop: "6px" }}>Resolução ultrawide (1200x400) recomendada.</p>
              </div>
            </div>
          </div>
          <div className="form-grupo">
            <label className="form-label">Imagem do Card (Catalogo)</label>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--espaco-sm)" }}>
              {imagemCardUrl && (
                <div style={{ width: "160px", height: "160px", borderRadius: "12px", border: "1px solid var(--cor-borda)", background: `url(${imagemCardUrl}) center/cover` }} />
              )}
              <div>
                <input type="file" accept="image/png, image/jpeg, image/webp" onChange={handleUploadCard} style={{ display: "none" }} id="upload-evento-card" />
                <label htmlFor="upload-evento-card" className="btn btn-secundario btn-sm" style={{ cursor: "pointer", pointerEvents: uploadingCard ? "none" : "auto", opacity: uploadingCard ? 0.6 : 1 }}>
                  {uploadingCard ? "Enviando Imagem..." : "📱 Escolher Imagem Quadrada do PC"}
                </label>
                <p className="texto-terciario texto-xs" style={{ marginTop: "6px" }}>Resolução (1080x1350 ou Proporção 1:1 Quadrada) ideal para a Vitrine de Eventos.</p>
              </div>
            </div>
          </div>
          
          <div className="form-grupo" style={{ background: "var(--cor-fundo-cartao)", padding: "16px", borderRadius: "8px", border: "1px solid var(--cor-borda)", marginTop: "16px", marginBottom: "16px" }}>
            <label className="form-label" style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", margin: 0 }}>
              <input type="checkbox" checked={transferiveis} onChange={(e) => setTransferiveis(e.target.checked)} style={{ width: "20px", height: "20px", accentColor: "var(--cor-primaria)" }} />
              <div>
                <span style={{ fontWeight: 600, display: "block", marginBottom: "2px" }}>Ingressos Transferíveis</span>
                <span className="texto-terciario texto-xs" style={{ fontWeight: "normal" }}>Se desmarcado, os compradores não poderão repassar ou transferir o QR code via site para outros CPFs.</span>
              </div>
            </label>
          </div>

          <div className="form-grupo">
            <label className="form-label">Categoria</label>
            <select className="form-select" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              <option value="">Selecione...</option>
              {CATEGORIAS_EVENTO.map((c) => (
                <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>
              ))}
            </select>
          </div>
          <div className="grid-responsivo" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <div className="form-grupo">
              <label className="form-label">Início *</label>
              <input type="datetime-local" className="form-input" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} required />
            </div>
            <div className="form-grupo">
              <label className="form-label">Término</label>
              <input type="datetime-local" className="form-input" value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
            </div>
          </div>
          <hr className="divider" />
          <h4>Local</h4>
          <div className="form-grupo">
            <label className="form-label">Nome do Local</label>
            <input type="text" className="form-input" value={localNome} onChange={(e) => setLocalNome(e.target.value)} />
          </div>
          <div className="form-grupo">
            <label className="form-label">Endereço</label>
            <input type="text" className="form-input" value={localEndereco} onChange={(e) => setLocalEndereco(e.target.value)} />
          </div>
          <div className="grid-responsivo" style={{ gridTemplateColumns: "1fr 120px" }}>
            <div className="form-grupo">
              <label className="form-label">Cidade</label>
              <input type="text" className="form-input" value={localCidade} onChange={(e) => setLocalCidade(e.target.value)} />
            </div>
            <div className="form-grupo">
              <label className="form-label">Estado</label>
              <select className="form-select" value={localEstado} onChange={(e) => setLocalEstado(e.target.value)}>
                <option value="">UF</option>
                {ESTADOS_BR.map((uf) => (
                  <option key={uf} value={uf}>{uf}</option>
                ))}
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primario btn-full btn-lg" disabled={salvando}>
            {salvando ? <><span className="loading-spinner" /> Salvando...</> : "Salvar Alterações"}
          </button>
        </form>
      )}

      {/* ==================== TAB: LOTES ==================== */}
      {tab === "lotes" && (
        <div className="flex-col gap-lg">
          {/* Lotes existentes */}
          {lotes.map((l) => (
            <div key={l.id} className="card">
              <div className="card-corpo">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", flexWrap: "wrap", gap: "var(--espaco-sm)" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--espaco-sm)", marginBottom: "var(--espaco-xs)" }}>
                      <h4>{l.nome}</h4>
                      <span className={`badge ${l.ativo ? "status-sucesso" : "status-neutro"}`}>
                        {l.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                    {l.descricao && <p className="texto-xs texto-terciario">{l.descricao}</p>}
                    <p className="texto-secundario texto-pequeno" style={{ marginTop: "var(--espaco-xs)" }}>
                      {l.quantidade_vendida || 0} / {l.quantidade_total} vendidos
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontWeight: 800, fontSize: "1.25rem", color: "var(--cor-sucesso)" }}>
                      {formatarMoeda(l.preco)}
                    </p>
                    <div style={{ display: "flex", gap: "var(--espaco-xs)", marginTop: "var(--espaco-xs)" }}>
                      <button className="btn btn-fantasma btn-sm" onClick={() => handleToggleLote(l.id, l.ativo || false)}>
                        {l.ativo ? "Desativar" : "Ativar"}
                      </button>
                      {(l.quantidade_vendida || 0) === 0 && (
                        <button className="btn btn-perigo btn-sm" onClick={() => handleRemoverLote(l.id)}>
                          Remover
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                {/* Barra de progresso */}
                <div style={{ marginTop: "var(--espaco-md)", background: "var(--cor-fundo-input)", borderRadius: "var(--raio-full)", height: "6px", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${Math.min(100, ((l.quantidade_vendida || 0) / l.quantidade_total) * 100)}%`,
                      height: "100%",
                      background: "var(--gradiente-primario)",
                      borderRadius: "var(--raio-full)",
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Adicionar lote */}
          <div className="card">
            <div className="card-header">
              <h4>➕ Adicionar Lote</h4>
            </div>
            <div className="card-corpo flex-col gap-md">
              <div className="grid-responsivo" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
                <div className="form-grupo">
                  <label className="form-label">Nome *</label>
                  <input
                    type="text" className="form-input" placeholder="Ex: 1º Lote"
                    value={novoLote.nome} onChange={(e) => setNovoLote({ ...novoLote, nome: e.target.value })}
                  />
                </div>
                <div className="form-grupo">
                  <label className="form-label">Preço (R$) *</label>
                  <input
                    type="number" step="0.01" min="0" className="form-input" placeholder="0.00"
                    value={novoLote.preco} onChange={(e) => setNovoLote({ ...novoLote, preco: e.target.value })}
                  />
                </div>
                <div className="form-grupo">
                  <label className="form-label">Quantidade *</label>
                  <input
                    type="number" min="1" className="form-input" placeholder="100"
                    value={novoLote.qtd} onChange={(e) => setNovoLote({ ...novoLote, qtd: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grupo">
                <label className="form-label">Descrição (opcional)</label>
                <input
                  type="text" className="form-input" placeholder="Ex: Lote promocional"
                  value={novoLote.descricao} onChange={(e) => setNovoLote({ ...novoLote, descricao: e.target.value })}
                />
              </div>
              <button className="btn btn-primario btn-full" onClick={handleAdicionarLote} disabled={carregando}>
                {carregando ? <><span className="loading-spinner" /> Adicionando...</> : "Adicionar Lote"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB: VENDAS ==================== */}
      {tab === "stats" && (
        <div className="flex-col gap-lg">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-label">Ingressos Vendidos</div>
              <div className="stat-card-valor">{totalVendido}</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-label">Capacidade Total</div>
              <div className="stat-card-valor">{totalCapacidade}</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-label">Faturamento Bruto</div>
              <div className="stat-card-valor" style={{ color: "var(--cor-sucesso)" }}>
                {formatarMoeda(faturamento)}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-card-label">Taxa de Ocupação</div>
              <div className="stat-card-valor">
                {totalCapacidade > 0 ? Math.round((totalVendido / totalCapacidade) * 100) : 0}%
              </div>
            </div>
          </div>

          {/* Vendas por lote */}
          <div className="card">
            <div className="card-header"><h4>Vendas por Lote</h4></div>
            {lotes.map((l) => (
              <div key={l.id} style={{ padding: "var(--espaco-md) var(--espaco-lg)", borderBottom: "1px solid var(--cor-borda)" }}>
                <div className="flex-between" style={{ marginBottom: "var(--espaco-xs)" }}>
                  <span style={{ fontWeight: 600 }}>{l.nome}</span>
                  <span>{l.quantidade_vendida || 0} / {l.quantidade_total}</span>
                </div>
                <div style={{ background: "var(--cor-fundo-input)", borderRadius: "var(--raio-full)", height: "8px", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${Math.min(100, ((l.quantidade_vendida || 0) / l.quantidade_total) * 100)}%`,
                      height: "100%",
                      background: l.ativo ? "var(--gradiente-primario)" : "var(--cor-texto-terciario)",
                      borderRadius: "var(--raio-full)",
                    }}
                  />
                </div>
                <div className="flex-between texto-xs texto-terciario" style={{ marginTop: "var(--espaco-xs)" }}>
                  <span>{formatarMoeda(l.preco)} /un</span>
                  <span>{formatarMoeda(l.preco * (l.quantidade_vendida || 0))}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
