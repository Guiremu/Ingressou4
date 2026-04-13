import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Footer() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let ehProdutor = false;
  if (user) {
    const { data: membros } = await supabase
      .from("membros_organizadora")
      .select("id")
      .eq("usuario_id", user.id)
      .eq("ativo", true)
      .limit(1);
    ehProdutor = !!membros && membros.length > 0;
  }

  return (
    <footer
      style={{
        borderTop: "1px solid var(--cor-borda)",
        padding: "var(--espaco-2xl) 0",
        marginTop: "var(--espaco-3xl)",
      }}
    >
      <div className="container">
        <div
          className="footer-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "var(--espaco-xl)",
            marginBottom: "var(--espaco-xl)",
          }}
        >
          <div>
            <h4
              className="texto-gradiente"
              style={{ marginBottom: "var(--espaco-sm)" }}
            >
              Ingressou
            </h4>
            <p className="texto-secundario texto-pequeno">
              Sua plataforma de ingressos. Compre, venda e valide ingressos com
              segurança e praticidade.
            </p>
          </div>
          <div>
            <h6
              style={{
                marginBottom: "var(--espaco-sm)",
                color: "var(--cor-texto-secundario)",
              }}
            >
              Para Você
            </h6>
            <div className="flex-col gap-xs">
              <Link href="/" style={{ color: "var(--cor-texto-terciario)", fontSize: "0.875rem" }}>
                Explorar Eventos
              </Link>
              {user && (
                <>
                  <Link href="/meus-ingressos" style={{ color: "var(--cor-texto-terciario)", fontSize: "0.875rem" }}>
                    Meus Ingressos
                  </Link>
                  <Link href="/perfil" style={{ color: "var(--cor-texto-terciario)", fontSize: "0.875rem" }}>
                    Meu Perfil
                  </Link>
                </>
              )}
            </div>
          </div>

          <div>
            <h6
              style={{
                marginBottom: "var(--espaco-sm)",
                color: "var(--cor-texto-secundario)",
              }}
            >
              Para Produtores
            </h6>
            <div className="flex-col gap-xs">
              {ehProdutor && (
                <Link href="/painel" style={{ color: "var(--cor-texto-terciario)", fontSize: "0.875rem" }}>
                  Painel do Produtor
                </Link>
              )}
              <Link href="/cadastro" style={{ color: "var(--cor-texto-terciario)", fontSize: "0.875rem" }}>
                Criar Conta
              </Link>
            </div>
          </div>

          <div>
            <h6
              style={{
                marginBottom: "var(--espaco-sm)",
                color: "var(--cor-texto-secundario)",
              }}
            >
              Institucional
            </h6>
            <div className="flex-col gap-xs">
              <Link href="/termos-de-uso" style={{ color: "var(--cor-texto-terciario)", fontSize: "0.875rem" }}>
                Termos de Uso
              </Link>
              <Link href="/politica-de-privacidade" style={{ color: "var(--cor-texto-terciario)", fontSize: "0.875rem" }}>
                Política de Privacidade
              </Link>
            </div>
          </div>
        </div>
        <hr className="divider" />
        <p className="texto-terciario texto-xs" style={{ textAlign: "center" }}>
          © {new Date().getFullYear()} Ingressou. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}
