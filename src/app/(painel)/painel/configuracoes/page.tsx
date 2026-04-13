import { getMembroAtivo } from "@/lib/server-utils";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ConfiguracoesForm from "./ConfiguracoesForm";

export const metadata = { title: "Configurações | Ingressou" };

export default async function ConfiguracoesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const membro = await getMembroAtivo(supabase, user.id);

  if (!membro || (membro.cargo !== "master" && membro.cargo !== "admin")) {
    return (
      <div className="vazio">
        <div className="vazio-icone">🔒</div>
        <h3 className="vazio-titulo">Acesso Restrito</h3>
        <p className="vazio-descricao">Apenas os gerentes da organizadora têm permissão a essa vista.</p>
      </div>
    );
  }

  // Obter organizadora para preencher formulario
  const { data: organizadora } = await supabase
    .from("organizadoras")
    .select("descricao, logo_url, banner_url, telefone_contato, email_contato, nome, slug")
    .eq("id", membro.organizadora_id)
    .single();

  if (!organizadora) return <div>Organadora não encontrada.</div>;

  return (
    <div>
      <div style={{ marginBottom: "var(--espaco-xl)" }}>
        <h2>Configurações e Vitrine</h2>
        <p className="texto-secundario texto-pequeno">
          Personalize a identidade da sua marca pública e dados institucionais na plataforma Ingressou.
        </p>
      </div>
      
      <ConfiguracoesForm orgId={membro.organizadora_id} preloadedData={organizadora} />
    </div>
  );
}
