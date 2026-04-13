import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import WorkspaceSwitcher from "@/components/layout/WorkspaceSwitcher";
import { cookies } from "next/headers";

export default async function PainelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirect=/painel");

  const cookieStore = await cookies();
  const orgAtivaId = cookieStore.get("ingressou_org_ativa")?.value;

  // Buscar organizadoras do usuário
  const { data: membros } = await supabase
    .from("membros_organizadora")
    .select(
      `
      id,
      cargo,
      organizadoras (
        id, nome, slug, logo_url
      )
    `
    )
    .eq("usuario_id", user.id)
    .eq("ativo", true);

  const organizadoras = membros?.map((m) => ({
    membro_id: m.id,
    cargo: m.cargo,
    ...(m.organizadoras as unknown as {
      id: string;
      nome: string;
      slug: string;
      logo_url: string | null;
    }),
  }));

  return (
    <>
      <Header />
      <div className="layout-painel">
        {/* Sidebar Desktop */}
        <aside className="sidebar">
          {/* Workspace Switcher */}
          {organizadoras && organizadoras.length > 0 ? (
            <WorkspaceSwitcher
              organizadoras={organizadoras.map((o) => ({
                id: o.id,
                nome: o.nome,
                cargo: o.cargo,
              }))}
              ativaId={orgAtivaId || organizadoras[0].id}
            />
          ) : (
            <div
              style={{ padding: "0 var(--espaco-md)", marginBottom: "var(--espaco-lg)" }}
            >
              <Link
                href="/painel/nova-organizadora"
                className="btn btn-primario btn-full btn-sm"
              >
                + Criar Organizadora
              </Link>
            </div>
          )}

          {/* Navegação */}
          <nav className="sidebar-section">
            <div className="sidebar-section-titulo">Menu Principal</div>
            <Link href="/painel" className="sidebar-link">
              <span className="sidebar-link-icone">📊</span>
              Dashboard
            </Link>
            <Link href="/painel/eventos" className="sidebar-link">
              <span className="sidebar-link-icone">🎫</span>
              Eventos
            </Link>
            <Link href="/painel/financeiro" className="sidebar-link">
              <span className="sidebar-link-icone">💰</span>
              Financeiro
            </Link>
          </nav>

          <nav className="sidebar-section">
            <div className="sidebar-section-titulo">Equipe</div>
            <Link href="/painel/equipe" className="sidebar-link">
              <span className="sidebar-link-icone">👥</span>
              Membros
            </Link>
            <Link href="/painel/portaria" className="sidebar-link">
              <span className="sidebar-link-icone">📱</span>
              Portaria / Scanner
            </Link>
          </nav>

          <nav className="sidebar-section">
            <div className="sidebar-section-titulo">Organizadora</div>
            <Link href="/painel/configuracoes" className="sidebar-link">
              <span className="sidebar-link-icone">⚙️</span>
              Configurações
            </Link>
            <Link href="/painel/nova-organizadora" className="sidebar-link">
              <span className="sidebar-link-icone">➕</span>
              Nova Organizadora
            </Link>
          </nav>
        </aside>

        {/* Conteúdo principal */}
        <main className="conteudo-painel">{children}</main>
      </div>

      <nav className="mobile-bottom-nav">
        <div className="mobile-bottom-nav-inner" style={{ overflowX: "auto", display: "flex", justifyContent: "flex-start", gap: "var(--espaco-sm)", padding: "0 var(--espaco-md)", scrollbarWidth: "none" }}>
          <style>{`.mobile-bottom-nav-inner::-webkit-scrollbar { display: none; } .mobile-bottom-nav-link { flex-shrink: 0; min-width: 60px; }`}</style>
          
          <Link href="/painel" className="mobile-bottom-nav-link">
            <span className="mobile-bottom-nav-icone">📊</span>
            Dashboard
          </Link>
          <Link href="/painel/eventos" className="mobile-bottom-nav-link">
            <span className="mobile-bottom-nav-icone">🎫</span>
            Eventos
          </Link>
          <Link href="/painel/portaria" className="mobile-bottom-nav-link">
            <span className="mobile-bottom-nav-icone">📱</span>
            Portaria
          </Link>
          <Link href="/painel/financeiro" className="mobile-bottom-nav-link">
            <span className="mobile-bottom-nav-icone">💰</span>
            Financeiro
          </Link>
          <Link href="/painel/equipe" className="mobile-bottom-nav-link">
            <span className="mobile-bottom-nav-icone">👥</span>
            Equipe
          </Link>
          <Link href="/painel/configuracoes" className="mobile-bottom-nav-link">
            <span className="mobile-bottom-nav-icone">⚙️</span>
            Configuração
          </Link>
          <Link href="/" className="mobile-bottom-nav-link">
             <span className="mobile-bottom-nav-icone">🏠</span>
             Início
          </Link>
        </div>
      </nav>
    </>
  );
}
