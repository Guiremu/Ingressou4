import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatarMoeda, formatarData } from "@/lib/utils";
import Footer from "@/components/layout/Footer";
import { CATEGORIAS_EVENTO } from "@/lib/constants";

export const revalidate = 60; // ISR: revalida a cada 60s

export default async function HomePage() {
  const supabase = await createClient();

  const { data: eventos } = await supabase
    .from("eventos")
    .select(
      `
      id,
      titulo,
      slug,
      descricao,
      data_inicio,
      local_nome,
      local_cidade,
      local_estado,
      imagem_capa_url,
      categoria,
      organizadoras!inner (
        slug,
        nome
      ),
      lotes (
        preco,
        ativo,
        quantidade_total,
        quantidade_vendida
      )
    `
    )
    .eq("status", "publicado")
    .gte("data_inicio", new Date().toISOString())
    .order("data_inicio", { ascending: true })
    .limit(20);

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="container hero-content">
          <h1 className="hero-titulo">
            Encontre os melhores{" "}
            <span className="texto-gradiente">eventos</span> perto de você
          </h1>
          <p className="hero-subtitulo">
            Descubra festas, shows, workshops e muito mais. Compre seus
            ingressos com segurança e praticidade.
          </p>
          <div className="categorias-container" style={{ display: "flex", gap: "var(--espaco-sm)", flexWrap: "wrap" }}>
            {CATEGORIAS_EVENTO.slice(0, 6).map((cat) => (
              <span
                key={cat.value}
                className="badge"
                style={{
                  background: "var(--cor-fundo-card)",
                  color: "var(--cor-texto-secundario)",
                  padding: "0.5rem 1rem",
                  fontSize: "0.875rem",
                  cursor: "pointer",
                  border: "1px solid var(--cor-borda)",
                }}
              >
                {cat.emoji} {cat.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Catálogo de Eventos */}
      <section
        className="container"
        style={{ paddingTop: "var(--espaco-2xl)", paddingBottom: "var(--espaco-3xl)" }}
      >
        <div
          className="flex-between"
          style={{ marginBottom: "var(--espaco-xl)" }}
        >
          <div>
            <h2>Próximos Eventos</h2>
            <p className="texto-secundario texto-pequeno">
              Encontre algo incrível para fazer
            </p>
          </div>
        </div>

        {eventos && eventos.length > 0 ? (
          <div className="grid-eventos">
            {eventos.map((evento) => {
              const org = evento.organizadoras as unknown as {
                slug: string;
                nome: string;
              };
              const lotesAtivos = (
                evento.lotes as Array<{
                  preco: number;
                  ativo: boolean | null;
                  quantidade_total: number;
                  quantidade_vendida: number | null;
                }>
              )?.filter(
                (l) =>
                  l.ativo &&
                  l.quantidade_total - (l.quantidade_vendida || 0) > 0
              );
              const menorPreco = lotesAtivos?.length
                ? Math.min(...lotesAtivos.map((l) => l.preco))
                : null;
              const categoriaInfo = CATEGORIAS_EVENTO.find(
                (c) => c.value === evento.categoria
              );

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
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {!evento.imagem_capa_url && (
                      <span style={{ fontSize: "3rem", opacity: 0.3 }}>
                        🎫
                      </span>
                    )}
                  </div>
                  <div className="card-evento-data">
                    {formatarData(evento.data_inicio, {
                      day: "2-digit",
                      month: "short",
                    })}
                  </div>
                  {categoriaInfo && (
                    <div className="card-evento-categoria">
                      {categoriaInfo.emoji} {categoriaInfo.label}
                    </div>
                  )}
                  <div className="card-corpo">
                    <h3 className="card-evento-titulo">{evento.titulo}</h3>
                    <p className="card-evento-local">
                      📍{" "}
                      {[evento.local_nome, evento.local_cidade, evento.local_estado]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <div
                      className="flex-between"
                      style={{ marginTop: "var(--espaco-md)" }}
                    >
                      <div>
                        {menorPreco !== null ? (
                          <>
                            <span className="card-evento-preco-label">
                              A partir de{" "}
                            </span>
                            <span className="card-evento-preco">
                              {formatarMoeda(menorPreco)}
                            </span>
                          </>
                        ) : (
                          <span className="texto-terciario texto-pequeno">
                            Esgotado
                          </span>
                        )}
                      </div>
                      <span className="texto-terciario texto-xs">
                        {org.nome}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="vazio">
            <div className="vazio-icone">🎭</div>
            <h3 className="vazio-titulo">Nenhum evento disponível</h3>
            <p className="vazio-descricao">
              Ainda não há eventos publicados. Volte em breve ou crie sua
              própria organizadora!
            </p>
            <Link href="/cadastro" className="btn btn-primario">
              Criar Conta
            </Link>
          </div>
        )}
      </section>
      <Footer />
    </>
  );
}
