import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import CheckoutForm from "./CheckoutForm";
import { formatarMoeda } from "@/lib/utils";

interface PageProps {
  searchParams: Promise<{
    evento?: string;
    lote?: string;
  }>;
}

export const metadata = {
  title: "Checkout | Ingressou",
};

export default async function CheckoutPage({ searchParams }: PageProps) {
  const { evento: eventoId, lote: loteId } = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?redirect=/checkout/novo?evento=${eventoId}&lote=${loteId}`);

  if (!eventoId || !loteId) notFound();

  // Buscar evento com lotes
  const { data: evento } = await supabase
    .from("eventos")
    .select(
      `
      id, titulo, slug, data_inicio, local_nome, local_cidade, local_estado, imagem_capa_url,
      organizadoras!inner(nome, slug, margem_plataforma),
      lotes(id, nome, descricao, preco, quantidade_total, quantidade_vendida, ativo)
    `
    )
    .eq("id", eventoId)
    .eq("status", "publicado")
    .single();

  if (!evento) notFound();

  const org = evento.organizadoras as unknown as {
    nome: string;
    slug: string;
    margem_plataforma: number;
  };

  const lotes = (
    evento.lotes as Array<{
      id: string;
      nome: string;
      descricao: string | null;
      preco: number;
      quantidade_total: number;
      quantidade_vendida: number | null;
      ativo: boolean | null;
    }>
  )?.filter((l) => l.ativo && l.quantidade_total - (l.quantidade_vendida || 0) > 0);

  const loteSelecionado = lotes?.find((l) => l.id === loteId);
  if (!loteSelecionado) notFound();

  // Buscar perfil do usuário
  const { data: perfil } = await supabase
    .from("usuarios")
    .select("nome_completo, cpf")
    .eq("id", user.id)
    .single();

  return (
    <div
      className="container"
      style={{
        paddingTop: "var(--espaco-xl)",
        paddingBottom: "var(--espaco-3xl)",
        maxWidth: "900px",
      }}
    >
      <h2 style={{ marginBottom: "var(--espaco-xs)" }}>Checkout</h2>
      <p className="texto-secundario texto-pequeno" style={{ marginBottom: "var(--espaco-xl)" }}>
        Finalize sua compra para <strong>{evento.titulo}</strong>
      </p>

      {/* Resumo do evento */}
      <div className="card" style={{ marginBottom: "var(--espaco-xl)" }}>
        <div className="card-corpo" style={{ display: "flex", gap: "var(--espaco-lg)", alignItems: "center", flexWrap: "wrap" }}>
          <div
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "var(--raio-md)",
              background: evento.imagem_capa_url
                ? `url(${evento.imagem_capa_url}) center/cover`
                : "var(--gradiente-primario)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {!evento.imagem_capa_url && <span style={{ fontSize: "2rem", opacity: 0.3 }}>🎫</span>}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h4 style={{ marginBottom: "var(--espaco-xs)" }}>{evento.titulo}</h4>
            <p className="texto-secundario texto-pequeno">
              📅 {new Date(evento.data_inicio).toLocaleDateString("pt-BR", {
                weekday: "long",
                day: "2-digit",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
            {evento.local_nome && (
              <p className="texto-terciario texto-xs">
                📍 {[evento.local_nome, evento.local_cidade].filter(Boolean).join(", ")}
              </p>
            )}
          </div>
          <div style={{ textAlign: "right" }}>
            <span className="texto-xs texto-terciario">Lote: {loteSelecionado.nome}</span>
            <p style={{ fontWeight: 800, fontSize: "1.25rem", color: "var(--cor-sucesso)" }}>
              {formatarMoeda(loteSelecionado.preco)}
            </p>
          </div>
        </div>
      </div>

      <CheckoutForm
        evento={evento}
        lote={loteSelecionado}
        lotes={lotes || []}
        perfilNome={perfil?.nome_completo || ""}
        perfilCpf={perfil?.cpf || ""}
        orgNome={org.nome}
      />
    </div>
  );
}
