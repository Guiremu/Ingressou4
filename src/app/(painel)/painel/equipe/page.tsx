import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EquipeManager from "./EquipeManager";
import { getMembroAtivo } from "@/lib/server-utils";

export const metadata = { title: "Equipe | Ingressou" };

export default async function EquipePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const membro = await getMembroAtivo(supabase, user.id);

  if (!membro) {
    return (
      <div className="vazio">
        <div className="vazio-icone">👥</div>
        <h3 className="vazio-titulo">Sem Organizadora</h3>
        <p className="vazio-descricao">
          Você precisa ser membro de uma organizadora para acessar a equipe.
        </p>
      </div>
    );
  }

  const org = membro.organizadoras as unknown as { id: string; nome: string };

  // Buscar membros da organizadora
  const { data: membros } = await supabase
    .from("membros_organizadora")
    .select("id, cargo, ativo, criado_em, usuarios(id, nome_completo, cpf)")
    .eq("organizadora_id", membro.organizadora_id)
    .order("criado_em", { ascending: true });

  // Buscar convites pendentes
  const { data: convites } = await supabase
    .from("convites")
    .select("id, email, cargo, aceito, expira_em, criado_em")
    .eq("organizadora_id", membro.organizadora_id)
    .is("aceito", null)
    .order("criado_em", { ascending: false });

  return (
    <EquipeManager
      orgId={membro.organizadora_id}
      orgNome={org.nome}
      cargoAtual={membro.cargo}
      usuarioAtualId={user.id}
      membros={
        membros?.map((m) => {
          const u = m.usuarios as unknown as {
            id: string;
            nome_completo: string;
            cpf: string;
          };
          return {
            id: m.id,
            cargo: m.cargo,
            ativo: m.ativo ?? true,
            criadoEm: m.criado_em || "",
            usuario: { ...u, email: "Email oculto" },
          };
        }) || []
      }
      convites={convites || []}
    />
  );
}
