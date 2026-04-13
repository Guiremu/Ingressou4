import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import MobileMenuButton from "./MobileMenuButton";

export default async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let perfil = null;
  let ehProdutor = false;

  if (user) {
    const { data } = await supabase
      .from("usuarios")
      .select("nome_completo")
      .eq("id", user.id)
      .single();
    perfil = data;

    const { data: membros } = await supabase
      .from("membros_organizadora")
      .select("id")
      .eq("usuario_id", user.id)
      .eq("ativo", true)
      .limit(1);
    ehProdutor = (membros && membros.length > 0) || false;
  }

  const iniciais = perfil?.nome_completo
    ? perfil.nome_completo
        .split(" ")
        .slice(0, 2)
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
    : "?";

  return (
    <header className="header">
      <div className="header-inner">
        <Link href="/" className="header-logo">
          Ingressou
        </Link>

        {/* Desktop navigation */}
        <nav className="header-nav">
          <Link href="/" className="header-nav-link">
            Eventos
          </Link>

          {user ? (
            <>
              <Link href="/meus-ingressos" className="header-nav-link">
                Meus Ingressos
              </Link>
              {ehProdutor && (
                <Link href="/painel" className="header-nav-link">
                  Painel
                </Link>
              )}
              <Link href="/painel" className="avatar avatar-sm" title={perfil?.nome_completo || "Perfil"}>
                {iniciais}
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-fantasma btn-sm">
                Entrar
              </Link>
              <Link href="/cadastro" className="btn btn-primario btn-sm">
                Cadastrar
              </Link>
            </>
          )}
        </nav>

        {/* Mobile menu button */}
        <MobileMenuButton
          isLoggedIn={!!user}
          nome={perfil?.nome_completo || ""}
          iniciais={iniciais}
          ehProdutor={ehProdutor}
        />
      </div>
    </header>
  );
}
