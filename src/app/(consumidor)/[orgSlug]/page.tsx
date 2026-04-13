import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { formatarData, formatarMoeda } from "@/lib/utils";
import { CATEGORIAS_EVENTO } from "@/lib/constants";

interface PageProps {
  params: Promise<{ orgSlug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { orgSlug } = await params;
  const supabase = await createClient();

  const { data: org } = await supabase
    .from("organizadoras")
    .select("nome, descricao, logo_url")
    .eq("slug", orgSlug)
    .single();

  if (!org) return { title: "Organizadora não encontrada" };

  return {
    title: `${org.nome} | Ingressou Eventos`,
    description: org.descricao ? org.descricao.slice(0, 150) + "..." : `Página oficial de ${org.nome} na Ingressou.`,
    openGraph: {
      images: org.logo_url ? [org.logo_url] : [],
    },
  };
}

export const revalidate = 60; // Update cache a cada min

export default async function OrganizadoraPublicaPage({ params }: PageProps) {
  const { orgSlug } = await params;
  const supabase = await createClient();

  // Buscar organizadora
  const { data: org } = await supabase
    .from("organizadoras")
    .select("*")
    .eq("slug", orgSlug)
    .single();

  if (!org) notFound();

  // Buscar eventos concluidos e ativos da org (todos os publicados)
  const { data: eventos } = await supabase
    .from("eventos")
    .select(`
      id, titulo, slug, data_inicio, imagem_capa_url, categoria, local_cidade, local_estado, local_nome,
      lotes ( ativo, preco, quantidade_total, quantidade_vendida )
    `)
    .eq("organizadora_id", org.id)
    .eq("status", "publicado")
    .order("data_inicio", { ascending: false });

  const temContato = org.email_contato || org.telefone_contato;

  const agora = new Date();
  const proximosEventos = eventos?.filter(e => new Date(e.data_inicio) >= agora).reverse() || [];
  const eventosAnteriores = eventos?.filter(e => new Date(e.data_inicio) < agora) || [];

  return (
    <div style={{ paddingBottom: "var(--espaco-3xl)", minHeight: "100vh" }}>
      <style>{`
        .layout-vitrine {
          display: flex;
          flex-direction: column;
          gap: var(--espaco-2xl);
        }
        .hero-avatar {
           width: 80px; height: 80px; font-size: 1.5rem;
        }
        .hero-title { font-size: 1.8rem; }
        @media (min-width: 768px) {
          .layout-vitrine {
            display: grid;
            grid-template-columns: 1fr 3fr;
          }
          .hero-avatar { width: 120px; height: 120px; font-size: 2rem; }
          .hero-title { font-size: 2.5rem; }
        }
        details > summary { list-style: none; }
        details > summary::-webkit-details-marker { display: none; }
        details[open] .details-arrow { transform: rotate(180deg); }
        .details-arrow { transition: transform 0.2s ease; font-size: 0.8em; opacity: 0.7; }
      `}</style>
      {/* Hero Cover */}
      <section 
        style={{ 
          height: "320px", 
          position: "relative",
          background: org.banner_url ? `url(${org.banner_url}) center/cover no-repeat` : "var(--gradiente-primario)",
          borderBottom: "1px solid var(--cor-borda)"
        }}
      >
        <div style={{ 
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(9,9,11,1) 100%)"
        }} />
        
        <div className="container" style={{ position: "relative", height: "100%", display: "flex", alignItems: "flex-end", paddingBottom: "var(--espaco-xl)" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "var(--espaco-lg)" }}>
            <div 
              className="hero-avatar"
              style={{ 
                borderRadius: "24px", 
                background: org.logo_url ? `url(${org.logo_url}) center/cover no-repeat` : "var(--cor-superficie)",
                border: "4px solid var(--cor-fundo)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}
            >
              {!org.logo_url && "🏢"}
            </div>
            <div style={{ paddingBottom: "var(--espaco-sm)" }}>
              <h1 className="hero-title" style={{ marginBottom: "4px", lineHeight: "1.2" }}>{org.nome}</h1>
              <p className="texto-secundario" style={{ fontSize: "1rem" }}>
                @{org.slug}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container" style={{ marginTop: "var(--espaco-2xl)" }}>
        <div className="layout-vitrine">
          
          {/* Lado Esquerdo: Info */}
          <aside>
            <details className="card" style={{ cursor: "pointer" }}>
              <summary className="card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", outline: "none" }}>
                <h4 style={{ fontSize: "1rem", margin: 0 }}>Sobre nós</h4>
                <span className="details-arrow">▼</span>
              </summary>
              <div className="card-corpo" style={{ cursor: "auto", borderTop: "1px solid var(--cor-borda)", paddingTop: "var(--espaco-lg)" }}>
                {org.descricao ? (
                  <p className="texto-secundario texto-pequeno" style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
                    {org.descricao}
                  </p>
                ) : (
                  <p className="texto-terciario texto-pequeno">Esta organizadora ainda não adicionou uma descrição geral.</p>
                )}

                {temContato && (
                  <div style={{ marginTop: "var(--espaco-lg)", paddingTop: "var(--espaco-md)", borderTop: "1px solid var(--cor-borda)" }}>
                    <h5 style={{ marginBottom: "var(--espaco-sm)", fontSize: "0.9rem" }}>Contato & Suporte</h5>
                    <div style={{ display: "flex", flexDirection: "column", gap: "var(--espaco-xs)" }}>
                      {org.email_contato && (
                        <a href={`mailto:${org.email_contato}`} className="texto-primario texto-pequeno" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none", wordBreak: "break-all" }}>
                          ✉️ {org.email_contato}
                        </a>
                      )}
                      {org.telefone_contato && (
                        <a href={`https://wa.me/55${org.telefone_contato.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="texto-primario texto-pequeno" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
                          📱 {org.telefone_contato}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </details>
          </aside>

          {/* Lado Direito: Eventos */}
          <main>
            <h3 style={{ marginBottom: "var(--espaco-lg)" }}>Próximos Eventos</h3>

            {proximosEventos && proximosEventos.length > 0 ? (
              <div className="grid-eventos" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", marginBottom: "var(--espaco-2xl)" }}>
                {proximosEventos.map((evento) => {
                  const lotesAtivos = (
                    evento.lotes as Array<{ preco: number; ativo: boolean | null; quantidade_total: number; quantidade_vendida: number | null }>
                  )?.filter((l) => l.ativo && l.quantidade_total - (l.quantidade_vendida || 0) > 0);
                  const menorPreco = lotesAtivos?.length ? Math.min(...lotesAtivos.map((l) => l.preco)) : null;
                  const categoriaInfo = CATEGORIAS_EVENTO.find((c) => c.value === evento.categoria);

                  return (
                    <Link
                      href={`/${org.slug}/${evento.slug}`}
                      key={evento.id}
                      className="card card-interativo card-evento"
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      <div
                        className="card-evento-imagem"
                        style={{
                          background: evento.imagem_capa_url
                            ? `url(${evento.imagem_capa_url}) center/cover`
                            : "var(--gradiente-primario)",
                          display: "flex", alignItems: "center", justifyContent: "center"
                        }}
                      >
                        {!evento.imagem_capa_url && <span style={{ fontSize: "3rem", opacity: 0.3 }}>🎫</span>}
                      </div>

                      <div className="card-evento-data">
                        {formatarData(evento.data_inicio, { day: "2-digit", month: "short" })}
                      </div>
                      
                      {categoriaInfo && (
                        <div className="card-evento-categoria">
                          {categoriaInfo.emoji} {categoriaInfo.label}
                        </div>
                      )}

                      <div className="card-corpo" style={{ padding: "var(--espaco-md)" }}>
                        <h3 className="card-evento-titulo" style={{ fontSize: "1.1rem" }}>{evento.titulo}</h3>
                        <p className="card-evento-local texto-pequeno">
                          📍 {evento.local_nome || "Local a definir"} {evento.local_cidade ? `• ${evento.local_cidade}` : ""}
                        </p>
                        <div className="flex-between" style={{ marginTop: "var(--espaco-sm)", paddingTop: "var(--espaco-sm)", borderTop: "1px solid var(--cor-borda)" }}>
                          <div className="texto-secundario texto-pequeno">A partir de</div>
                          <div className="texto-primario" style={{ fontWeight: 600 }}>
                            {menorPreco !== null ? formatarMoeda(menorPreco) : "Esgotado"}
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="vazio" style={{ padding: "var(--espaco-2xl) var(--espaco-md)", background: "var(--cor-superficie)", border: "1px solid var(--cor-borda)", borderRadius: "var(--raio-lg)", marginBottom: "var(--espaco-2xl)" }}>
                <div className="vazio-icone">🎫</div>
                <h3 className="vazio-titulo">Sem Eventos no Momento</h3>
                <p className="vazio-descricao" style={{ fontSize: "0.9rem" }}>Acompanhe as novidades e siga nossas redes sociais para saber quando agendarmos novos shows!</p>
              </div>
            )}

            {/* Eventos Concluídos */}
            {eventosAnteriores && eventosAnteriores.length > 0 && (
              <div>
                <h3 style={{ marginBottom: "var(--espaco-lg)", opacity: 0.8 }}>Eventos Encerrados</h3>
                <div className="grid-eventos" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
                   {eventosAnteriores.map((evento) => {
                     const categoriaInfo = CATEGORIAS_EVENTO.find((c) => c.value === evento.categoria);
                     return (
                        <Link
                          href={`/${org.slug}/${evento.slug}`}
                          key={evento.id}
                          className="card card-interativo card-evento disabled-state"
                          style={{ textDecoration: "none", color: "inherit", opacity: 0.6 }}
                        >
                          <div
                            className="card-evento-imagem"
                            style={{
                              background: evento.imagem_capa_url
                                ? `url(${evento.imagem_capa_url}) center/cover`
                                : "var(--cor-superficie)",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              filter: "grayscale(100%)"
                            }}
                          >
                            {!evento.imagem_capa_url && <span style={{ fontSize: "3rem", opacity: 0.3 }}>✔️</span>}
                          </div>

                          <div className="card-evento-data" style={{ background: "var(--cor-fundo)"}}>
                            {formatarData(evento.data_inicio, { day: "2-digit", month: "short", year: "numeric" })}
                          </div>
                          
                          {categoriaInfo && (
                            <div className="card-evento-categoria">
                              {categoriaInfo.label}
                            </div>
                          )}

                          <div className="card-corpo" style={{ padding: "var(--espaco-md)" }}>
                            <h3 className="card-evento-titulo" style={{ fontSize: "1rem" }}>{evento.titulo}</h3>
                            <p className="card-evento-local texto-pequeno">
                              📍 Realizado em {evento.local_cidade || "Local reservado"}
                            </p>
                          </div>
                        </Link>
                     )
                   })}
                </div>
              </div>
            )}

          </main>
        </div>
      </section>
    </div>
  );
}
