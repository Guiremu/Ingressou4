import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { formatarMoeda } from "@/lib/utils";
import { getMembroAtivo } from "@/lib/server-utils";

export default async function FinanceiroPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const membro = await getMembroAtivo(supabase, user.id);

  if (!membro || membro.cargo !== "master") {
    return (
      <div className="vazio">
        <div className="vazio-icone">🔒</div>
        <h3 className="vazio-titulo">Acesso Restrito</h3>
        <p className="vazio-descricao">
          Apenas Masters têm acesso ao financeiro da organizadora.
        </p>
      </div>
    );
  }

  const orgId = membro.organizadora_id;

  const [{ data: carteira }, { data: transacoes }, { data: saques }] =
    await Promise.all([
      supabase
        .from("carteira")
        .select("*")
        .eq("organizadora_id", orgId)
        .single(),
      supabase
        .from("transacoes_carteira")
        .select("*")
        .eq(
          "carteira_id",
          (
            await supabase
              .from("carteira")
              .select("id")
              .eq("organizadora_id", orgId)
              .single()
          ).data?.id || ""
        )
        .order("criado_em", { ascending: false })
        .limit(20),
      supabase
        .from("solicitacoes_saque")
        .select("*")
        .eq("organizadora_id", orgId)
        .order("criado_em", { ascending: false })
        .limit(10),
    ]);

  return (
    <div>
      <h2 style={{ marginBottom: "var(--espaco-xs)" }}>Financeiro</h2>
      <p
        className="texto-secundario texto-pequeno"
        style={{ marginBottom: "var(--espaco-xl)" }}
      >
        Carteira e transações da organizadora
      </p>

      {/* Stats da Carteira */}
      <div className="stats-grid" style={{ marginBottom: "var(--espaco-xl)" }}>
        <div className="stat-card">
          <div className="stat-card-label">Saldo Disponível</div>
          <div
            className="stat-card-valor"
            style={{ color: "var(--cor-sucesso)" }}
          >
            {formatarMoeda(carteira?.saldo_disponivel || 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Saldo Bloqueado</div>
          <div className="stat-card-valor">
            {formatarMoeda(carteira?.saldo_bloqueado || 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Total Recebido</div>
          <div className="stat-card-valor">
            {formatarMoeda(carteira?.total_recebido || 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Total Sacado</div>
          <div className="stat-card-valor">
            {formatarMoeda(carteira?.total_sacado || 0)}
          </div>
        </div>
      </div>

      <div
        className="card card-corpo"
        style={{ marginBottom: "var(--espaco-xl)" }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--espaco-md)" }}>
          <div style={{ flex: "1 1 250px" }}>
            <h4>Solicitar Saque</h4>
            <p className="texto-secundario texto-pequeno">
              Transfira o saldo disponível para sua conta bancária via PIX
            </p>
          </div>
          <button
            className="btn btn-sucesso"
            disabled={(carteira?.saldo_disponivel || 0) <= 0}
            style={{ flexShrink: 0 }}
          >
            💸 Solicitar Saque
          </button>
        </div>
      </div>

      {/* Histórico de Transações */}
      <div className="card" style={{ marginBottom: "var(--espaco-xl)" }}>
        <div className="card-header">
          <h4>Histórico de Transações</h4>
        </div>
        {transacoes && transacoes.length > 0 ? (
          <div className="tabela-wrapper" style={{ border: "none" }}>
            <table className="tabela">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Tipo</th>
                  <th>Valor</th>
                  <th>Saldo Após</th>
                  <th>Descrição</th>
                </tr>
              </thead>
              <tbody>
                {transacoes.map((t) => (
                  <tr key={t.id}>
                    <td className="texto-secundario">
                      {new Date(t.criado_em!).toLocaleDateString("pt-BR")}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          t.tipo.startsWith("credito")
                            ? "status-sucesso"
                            : "status-erro"
                        }`}
                      >
                        {t.tipo.replace("_", " ")}
                      </span>
                    </td>
                    <td
                      style={{
                        fontWeight: 700,
                        color: t.tipo.startsWith("credito")
                          ? "var(--cor-sucesso)"
                          : "var(--cor-erro)",
                      }}
                    >
                      {t.tipo.startsWith("credito") ? "+" : "-"}
                      {formatarMoeda(Math.abs(t.valor))}
                    </td>
                    <td>{formatarMoeda(t.saldo_apos)}</td>
                    <td className="texto-terciario">{t.descricao || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card-corpo">
            <p className="texto-terciario" style={{ textAlign: "center" }}>
              Nenhuma transação registrada.
            </p>
          </div>
        )}
      </div>

      {/* Saques */}
      {saques && saques.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h4>Saques Solicitados</h4>
          </div>
          <div className="tabela-wrapper" style={{ border: "none" }}>
            <table className="tabela">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Valor</th>
                  <th>Status</th>
                  <th>Chave PIX</th>
                </tr>
              </thead>
              <tbody>
                {saques.map((s) => (
                  <tr key={s.id}>
                    <td className="texto-secundario">
                      {new Date(s.criado_em!).toLocaleDateString("pt-BR")}
                    </td>
                    <td style={{ fontWeight: 700 }}>
                      {formatarMoeda(s.valor)}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          s.status === "concluido"
                            ? "status-sucesso"
                            : s.status === "falha"
                            ? "status-erro"
                            : "status-aviso"
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="texto-terciario">
                      {s.chave_pix_destino}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
