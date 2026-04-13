"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatarCPF } from "@/lib/utils";

interface Membro {
  id: string;
  cargo: string;
  ativo: boolean;
  criadoEm: string;
  usuario: {
    id: string;
    nome_completo: string;
    email: string;
    cpf: string;
  };
}

interface Convite {
  id: string;
  email: string;
  cargo: string;
  aceito: boolean | null;
  expira_em: string | null;
  criado_em: string | null;
}

interface EquipeManagerProps {
  orgId: string;
  orgNome: string;
  cargoAtual: string;
  usuarioAtualId: string;
  membros: Membro[];
  convites: Convite[];
}

const CARGOS = [
  { value: "admin", label: "Administrador", emoji: "🛡️", desc: "Pode gerenciar eventos, equipe e financeiro" },
  { value: "moderador", label: "Moderador", emoji: "📋", desc: "Pode gerenciar eventos e portaria" },
  { value: "porteiro", label: "Porteiro", emoji: "📱", desc: "Acesso apenas à portaria/scanner" },
];

export default function EquipeManager({
  orgId,
  orgNome,
  cargoAtual,
  usuarioAtualId,
  membros: membrosIniciais,
  convites: convitesIniciais,
}: EquipeManagerProps) {
  const router = useRouter();
  const supabase = createClient();
  const isMaster = cargoAtual === "master";
  const isAdmin = cargoAtual === "master" || cargoAtual === "admin";

  const [membros] = useState<Membro[]>(membrosIniciais);
  const [convites, setConvites] = useState<Convite[]>(convitesIniciais);

  // Form de convite
  const [emailConvite, setEmailConvite] = useState("");
  const [cargoConvite, setCargoConvite] = useState("moderador");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  async function handleConvidar() {
    setErro("");
    setSucesso("");

    if (!emailConvite.trim() || !emailConvite.includes("@")) {
      setErro("Informe um e-mail válido.");
      return;
    }

    setCarregando(true);

    const { data, error } = await supabase.from("convites").insert({
      organizadora_id: orgId,
      email: emailConvite.trim().toLowerCase(),
      cargo: cargoConvite,
      convidado_por: usuarioAtualId,
      token: crypto.randomUUID(),
      expira_em: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    }).select("*").single();

    if (error) {
      if (error.message.includes("duplicate") || error.message.includes("unique")) {
        setErro("Já existe um convite pendente para este e-mail.");
      } else {
        setErro(error.message);
      }
    } else if (data) {
      setConvites([data as unknown as Convite, ...convites]);
      setEmailConvite("");
      setSucesso(`Convite enviado para ${data.email}!`);
    }

    setCarregando(false);
  }

  async function handleCancelarConvite(conviteId: string) {
    const { error } = await supabase
      .from("convites")
      .update({ aceito: false, expira_em: new Date().toISOString() })
      .eq("id", conviteId);

    if (!error) {
      setConvites(convites.filter((c) => c.id !== conviteId));
      setSucesso("Convite cancelado.");
    }
  }

  async function handleAlterarCargo(membroId: string, novoCargo: string) {
    const { error } = await supabase
      .from("membros_organizadora")
      .update({ cargo: novoCargo })
      .eq("id", membroId);

    if (error) {
      setErro(error.message);
    } else {
      setSucesso("Cargo atualizado!");
      router.refresh();
    }
  }

  async function handleRemoverMembro(membroId: string) {
    if (!confirm("Tem certeza que deseja remover este membro?")) return;

    const { error } = await supabase
      .from("membros_organizadora")
      .update({ ativo: false })
      .eq("id", membroId);

    if (error) {
      setErro(error.message);
    } else {
      setSucesso("Membro removido.");
      router.refresh();
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: "var(--espaco-xs)" }}>Equipe</h2>
      <p className="texto-secundario texto-pequeno" style={{ marginBottom: "var(--espaco-xl)" }}>
        Gerencie os membros de <strong>{orgNome}</strong>
      </p>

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

      {/* Membros atuais */}
      <div className="card" style={{ marginBottom: "var(--espaco-xl)" }}>
        <div className="card-header">
          <h4>Membros ({membros.filter((m) => m.ativo).length})</h4>
        </div>
        <div className="flex-col">
          {membros
            .filter((m) => m.ativo)
            .map((m) => (
              <div
                key={m.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "var(--espaco-md) var(--espaco-lg)",
                  borderBottom: "1px solid var(--cor-borda)",
                  flexWrap: "wrap",
                  gap: "var(--espaco-sm)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "var(--espaco-md)" }}>
                  <div className="avatar">
                    {m.usuario.nome_completo
                      .split(" ")
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()}
                  </div>
                  <div>
                    <p style={{ fontWeight: 600 }}>{m.usuario.nome_completo}</p>
                    <p className="texto-xs texto-terciario">{m.usuario.email}</p>
                    {m.usuario.cpf && (
                      <p className="texto-xs texto-terciario">CPF: {formatarCPF(m.usuario.cpf)}</p>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "var(--espaco-sm)" }}>
                  {m.cargo === "master" ? (
                    <span className="badge status-aviso">👑 Master</span>
                  ) : isAdmin ? (
                    <select
                      className="form-select"
                      value={m.cargo}
                      onChange={(e) => handleAlterarCargo(m.id, e.target.value)}
                      style={{ width: "auto", padding: "0.375rem 2rem 0.375rem 0.5rem", fontSize: "0.8125rem" }}
                    >
                      {CARGOS.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.emoji} {c.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="badge status-neutro">{m.cargo}</span>
                  )}
                  {isAdmin && m.cargo !== "master" && (
                    <button
                      className="btn btn-perigo btn-sm"
                      onClick={() => handleRemoverMembro(m.id)}
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Convidar membro */}
      {isAdmin && (
        <div className="card" style={{ marginBottom: "var(--espaco-xl)" }}>
          <div className="card-header">
            <h4>✉️ Convidar Membro</h4>
          </div>
          <div className="card-corpo flex-col gap-md">
            <div
              className="grid-responsivo"
              style={{ gridTemplateColumns: "1fr 160px" }}
            >
              <div className="form-grupo">
                <label className="form-label">E-mail</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="membro@email.com"
                  value={emailConvite}
                  onChange={(e) => setEmailConvite(e.target.value)}
                />
              </div>
              <div className="form-grupo">
                <label className="form-label">Cargo</label>
                <select
                  className="form-select"
                  value={cargoConvite}
                  onChange={(e) => setCargoConvite(e.target.value)}
                >
                  {CARGOS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.emoji} {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Descrição do cargo */}
            <p className="texto-xs texto-terciario">
              {CARGOS.find((c) => c.value === cargoConvite)?.desc}
            </p>

            <button
              className="btn btn-primario btn-full"
              onClick={handleConvidar}
              disabled={carregando}
            >
              {carregando ? (
                <>
                  <span className="loading-spinner" /> Enviando...
                </>
              ) : (
                "Enviar Convite"
              )}
            </button>
          </div>
        </div>
      )}

      {/* Convites pendentes */}
      {convites.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h4>Convites Pendentes ({convites.length})</h4>
          </div>
          <div className="flex-col">
            {convites.map((c) => (
              <div
                key={c.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "var(--espaco-md) var(--espaco-lg)",
                  borderBottom: "1px solid var(--cor-borda)",
                  flexWrap: "wrap",
                  gap: "var(--espaco-sm)",
                }}
              >
                <div>
                  <p style={{ fontWeight: 600 }}>{c.email}</p>
                  <p className="texto-xs texto-terciario">
                    Cargo: {c.cargo} • Enviado em{" "}
                    {c.criado_em ? new Date(c.criado_em).toLocaleDateString("pt-BR") : "Desconhecido"}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "var(--espaco-sm)" }}>
                  <span className="badge status-aviso">⏳ Pendente</span>
                  {isAdmin && (
                    <button
                      className="btn btn-fantasma btn-sm"
                      onClick={() => handleCancelarConvite(c.id)}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
