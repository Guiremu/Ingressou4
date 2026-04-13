import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { formatarMoeda } from "@/lib/utils";
import { getMembroAtivo } from "@/lib/server-utils";

export default async function PainelDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Buscar organizadora ativa
  const membro = await getMembroAtivo(supabase, user.id);

  if (!membro) {
    return (
      <div className="vazio">
        <div className="vazio-icone">🏢</div>
        <h3 className="vazio-titulo">Nenhuma Organizadora</h3>
        <p className="vazio-descricao">
          Você ainda não faz parte de nenhuma organizadora. Crie uma para
          começar a vender ingressos.
        </p>
        <Link href="/painel/nova-organizadora" className="btn btn-primario">
          Criar Organizadora
        </Link>
      </div>
    );
  }

  const orgId = membro.organizadora_id;

  // Buscar dados da org, carteira e eventos
  const [
    { data: org },
    { data: carteira },
    { data: eventos },
    { data: pedidosRecentes },
  ] = await Promise.all([
    supabase.from("organizadoras").select("*").eq("id", orgId).single(),
    supabase.from("carteira").select("*").eq("organizadora_id", orgId).single(),
    supabase
      .from("eventos")
      .select("id, titulo, slug, status, data_inicio")
      .eq("organizadora_id", orgId)
      .order("data_inicio", { ascending: false })
      .limit(5),
    supabase
      .from("pedidos")
      .select("id, valor_total, status, criado_em")
      .eq("organizadora_id", orgId)
      .eq("status", "pago")
      .order("criado_em", { ascending: false })
      .limit(10),
  ]);

  const totalVendas = pedidosRecentes?.reduce(
    (acc, p) => acc + (p.valor_total || 0),
    0
  ) || 0;
  const totalPedidos = pedidosRecentes?.length || 0;

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: "var(--espaco-xl)" }}>
        <div>
          <h2>Dashboard</h2>
          <p className="texto-secundario texto-pequeno">
            Visão geral de {org?.nome}
          </p>
        </div>
        <Link href="/painel/eventos/novo" className="btn btn-primario">
          + Novo Evento
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: "var(--espaco-xl)" }}>
        <div className="stat-card">
          <div className="stat-card-label">Saldo Disponível</div>
          <div className="stat-card-valor" style={{ color: "var(--cor-sucesso)" }}>
            {formatarMoeda(carteira?.saldo_disponivel || 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Total Recebido</div>
          <div className="stat-card-valor">
            {formatarMoeda(carteira?.total_recebido || 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Vendas Recentes</div>
          <div className="stat-card-valor">{formatarMoeda(totalVendas)}</div>
          <div className="stat-card-variacao texto-terciario">
            {totalPedidos} pedido{totalPedidos !== 1 ? "s" : ""}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Eventos Ativos</div>
          <div className="stat-card-valor">
            {eventos?.filter((e) => e.status === "publicado").length || 0}
          </div>
        </div>
      </div>

      {/* Eventos Recentes */}
      <div className="card" style={{ marginBottom: "var(--espaco-xl)" }}>
        <div className="card-header flex-between">
          <h4>Eventos</h4>
          <Link
            href="/painel/eventos"
            className="btn btn-fantasma btn-sm"
          >
            Ver todos →
          </Link>
        </div>
        {eventos && eventos.length > 0 ? (
          <div className="tabela-wrapper" style={{ border: "none" }}>
            <table className="tabela">
              <thead>
                <tr>
                  <th>Evento</th>
                  <th>Data</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {eventos.map((evento) => (
                  <tr key={evento.id}>
                    <td style={{ fontWeight: 600 }}>{evento.titulo}</td>
                    <td className="texto-secundario">
                      {new Date(evento.data_inicio).toLocaleDateString("pt-BR")}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          evento.status === "publicado"
                            ? "status-sucesso"
                            : evento.status === "rascunho"
                            ? "status-neutro"
                            : "status-aviso"
                        }`}
                      >
                        {evento.status}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`/painel/eventos/${evento.id}`}
                        className="btn btn-fantasma btn-sm"
                      >
                        Gerenciar
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card-corpo">
            <p className="texto-terciario" style={{ textAlign: "center" }}>
              Nenhum evento criado ainda.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
