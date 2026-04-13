import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { formatarMoeda, formatarDataHora, ingressosRestantes } from "@/lib/utils";
import { CATEGORIAS_EVENTO } from "@/lib/constants";

interface PageProps {
  params: Promise<{
    orgSlug: string;
    eventoSlug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { orgSlug, eventoSlug } = await params;
  const supabase = await createClient();
  const { data: evento } = await supabase
    .from("eventos")
    .select("titulo, descricao, organizadoras!inner(slug)")
    .eq("slug", eventoSlug)
    .eq("organizadoras.slug", orgSlug)
    .eq("status", "publicado")
    .single();

  if (!evento) return { title: "Evento não encontrado" };
  return {
    title: `${evento.titulo} | Ingressou`,
    description: evento.descricao?.slice(0, 160) || `Compre ingressos para ${evento.titulo}`,
  };
}

export default async function EventoPage({ params }: PageProps) {
  const { orgSlug, eventoSlug } = await params;
  const supabase = await createClient();

  const { data: evento } = await supabase
    .from("eventos")
    .select(
      `
      *,
      organizadoras!inner (
        id, nome, slug, logo_url, descricao
      ),
      lotes (
        id, nome, descricao, preco, quantidade_total, quantidade_vendida, ativo, ordem, data_inicio_venda, data_fim_venda
      )
    `
    )
    .eq("slug", eventoSlug)
    .eq("organizadoras.slug", orgSlug)
    .eq("status", "publicado")
    .single();

  if (!evento) notFound();

  const org = evento.organizadoras as unknown as {
    id: string;
    nome: string;
    slug: string;
    logo_url: string | null;
    descricao: string | null;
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
      ordem: number | null;
      data_inicio_venda: string | null;
      data_fim_venda: string | null;
    }>
  )
    ?.filter((l) => l.ativo)
    .sort((a, b) => (a.ordem || 0) - (b.ordem || 0));

  const menorPrecoLote = lotes?.length
    ? lotes.reduce(
        (menor, l) => {
          const restante = l.quantidade_total - (l.quantidade_vendida || 0);
          if (restante > 0 && l.preco < menor) return l.preco;
          return menor;
        },
        Infinity
      )
    : null;

  const categoriaInfo = CATEGORIAS_EVENTO.find(
    (c) => c.value === evento.categoria
  );

  return (
    <>
      <div className="container" style={{ paddingTop: "var(--espaco-lg)", paddingBottom: "var(--espaco-3xl)" }}>
        {/* Imagem de capa */}
        <div
          className="evento-capa"
          style={{
            width: "100%",
            height: "360px",
            borderRadius: "var(--raio-xl)",
            overflow: "hidden",
            marginBottom: "var(--espaco-xl)",
            background: evento.imagem_capa_url
              ? `url(${evento.imagem_capa_url}) center/cover`
              : "var(--gradiente-primario)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {!evento.imagem_capa_url && (
            <span style={{ fontSize: "5rem", opacity: 0.2 }}>🎫</span>
          )}
        </div>

        {/* Layout responsivo: 2 colunas desktop, 1 coluna mobile */}
        <div className="evento-layout">
          {/* Coluna principal */}
          <div>
            {categoriaInfo && (
              <span
                className="badge"
                style={{
                  background: "var(--cor-primaria-muted)",
                  color: "var(--cor-primaria-light)",
                  marginBottom: "var(--espaco-md)",
                }}
              >
                {categoriaInfo.emoji} {categoriaInfo.label}
              </span>
            )}

            <h1 style={{ marginBottom: "var(--espaco-md)" }}>{evento.titulo}</h1>

            <div
              className="flex-col gap-sm"
              style={{ marginBottom: "var(--espaco-xl)" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "var(--espaco-sm)" }}>
                <span style={{ fontSize: "1.25rem" }}>📅</span>
                <span>{formatarDataHora(evento.data_inicio)}</span>
                {evento.data_fim && (
                  <span className="texto-terciario desktop-only">
                    até {formatarDataHora(evento.data_fim)}
                  </span>
                )}
              </div>
              {evento.data_fim && (
                <div className="mobile-only texto-terciario texto-pequeno" style={{ paddingLeft: "2rem" }}>
                  até {formatarDataHora(evento.data_fim)}
                </div>
              )}

              {evento.local_nome && (
                <div style={{ display: "flex", alignItems: "flex-start", gap: "var(--espaco-sm)" }}>
                  <span style={{ fontSize: "1.25rem" }}>📍</span>
                  <span>
                    {[
                      evento.local_nome,
                      evento.local_endereco,
                      evento.local_cidade,
                      evento.local_estado,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </div>
              )}
            </div>

            <hr className="divider" />

            <h3 style={{ marginBottom: "var(--espaco-md)" }}>Sobre o Evento</h3>
            <p
              className="texto-secundario"
              style={{
                whiteSpace: "pre-wrap",
                lineHeight: 1.8,
                marginBottom: "var(--espaco-xl)",
              }}
            >
              {evento.descricao || "Sem descrição disponível."}
            </p>

            <hr className="divider" />

            {/* Organizadora */}
            <div style={{ display: "flex", alignItems: "center", gap: "var(--espaco-md)" }}>
              <div
                className="avatar avatar-lg"
                style={{
                  background: org.logo_url
                    ? `url(${org.logo_url}) center/cover`
                    : "var(--gradiente-primario)",
                }}
              >
                {!org.logo_url && org.nome[0]}
              </div>
              <div>
                <p className="texto-xs texto-terciario">Organizado por</p>
                <Link
                  href={`/${org.slug}`}
                  style={{ fontWeight: 600, fontSize: "1.1rem" }}
                >
                  {org.nome}
                </Link>
              </div>
            </div>
          </div>

          {/* Coluna lateral — Seleção de Ingressos (desktop) */}
          <div className="card ingressos-sidebar desktop-only">
            <div className="card-header">
              <h4>Ingressos</h4>
            </div>
            <div className="card-corpo flex-col gap-md">
              {lotes && lotes.length > 0 ? (
                lotes.map((lote) => {
                  const restantes =
                    lote.quantidade_total - (lote.quantidade_vendida || 0);
                  const esgotado = restantes <= 0;

                  return (
                    <div
                      key={lote.id}
                      style={{
                        padding: "var(--espaco-md)",
                        border: "1px solid var(--cor-borda)",
                        borderRadius: "var(--raio-md)",
                        opacity: esgotado ? 0.5 : 1,
                      }}
                    >
                      <div className="flex-between">
                        <div>
                          <p style={{ fontWeight: 600 }}>{lote.nome}</p>
                          {lote.descricao && (
                            <p className="texto-xs texto-terciario">
                              {lote.descricao}
                            </p>
                          )}
                        </div>
                        <p style={{ fontWeight: 800, fontSize: "1.125rem" }}>
                          {formatarMoeda(lote.preco)}
                        </p>
                      </div>
                      <div
                        className="flex-between"
                        style={{ marginTop: "var(--espaco-sm)" }}
                      >
                        <span className="texto-xs texto-terciario">
                          {ingressosRestantes(
                            lote.quantidade_total,
                            lote.quantidade_vendida || 0
                          )}
                        </span>
                        {!esgotado && (
                          <Link
                            href={`/checkout/novo?evento=${evento.id}&lote=${lote.id}`}
                            className="btn btn-primario btn-sm"
                          >
                            Comprar
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="texto-terciario" style={{ textAlign: "center" }}>
                  Nenhum lote disponível no momento.
                </p>
              )}
            </div>
          </div>

          {/* Seção de Ingressos MOBILE (inline, abaixo do conteúdo) */}
          <div className="mobile-only">
            <h3 style={{ marginBottom: "var(--espaco-md)", marginTop: "var(--espaco-md)" }}>Ingressos</h3>
            <div className="flex-col gap-md">
              {lotes && lotes.length > 0 ? (
                lotes.map((lote) => {
                  const restantes =
                    lote.quantidade_total - (lote.quantidade_vendida || 0);
                  const esgotado = restantes <= 0;

                  return (
                    <div
                      key={lote.id}
                      className="card"
                      style={{
                        opacity: esgotado ? 0.5 : 1,
                      }}
                    >
                      <div className="card-corpo">
                        <div className="flex-between" style={{ marginBottom: "var(--espaco-sm)" }}>
                          <div>
                            <p style={{ fontWeight: 600, fontSize: "1rem" }}>{lote.nome}</p>
                            {lote.descricao && (
                              <p className="texto-xs texto-terciario">{lote.descricao}</p>
                            )}
                          </div>
                          <p style={{ fontWeight: 800, fontSize: "1.25rem", color: "var(--cor-sucesso)" }}>
                            {formatarMoeda(lote.preco)}
                          </p>
                        </div>
                        <div className="flex-between">
                          <span className="texto-xs texto-terciario">
                            {ingressosRestantes(lote.quantidade_total, lote.quantidade_vendida || 0)}
                          </span>
                          {!esgotado && (
                            <Link
                              href={`/checkout/novo?evento=${evento.id}&lote=${lote.id}`}
                              className="btn btn-primario btn-sm"
                            >
                              Comprar
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="texto-terciario" style={{ textAlign: "center" }}>
                  Nenhum lote disponível no momento.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CTA Flutuante Mobile */}
      {lotes && lotes.length > 0 && menorPrecoLote !== Infinity && (
        <div className="cta-flutuante">
          <div className="cta-flutuante-inner">
            <div>
              <span className="texto-xs texto-terciario">A partir de</span>
              <p style={{ fontWeight: 800, fontSize: "1.25rem", color: "var(--cor-sucesso)", lineHeight: 1 }}>
                {formatarMoeda(menorPrecoLote!)}
              </p>
            </div>
            <a href="#ingressos-mobile" className="btn btn-primario">
              Ver Ingressos
            </a>
          </div>
        </div>
      )}
    </>
  );
}
