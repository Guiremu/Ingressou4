import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { formatarDataHora, formatarCPF, classePorStatus } from "@/lib/utils";
import CardIngresso from "@/components/ingressos/CardIngresso";

export const metadata = {
  title: "Meus Ingressos | Ingressou",
};

export default async function MeusIngressosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirect=/meus-ingressos");

  const { data: ingressos } = await supabase
    .from("ingressos")
    .select(
      `
      id,
      codigo_qr,
      nome_titular,
      cpf_titular,
      status,
      criado_em,
      eventos (
        id, titulo, data_inicio, local_nome, local_cidade, ingressos_transferiveis,
        organizadoras (nome, slug)
      ),
      lotes (nome, preco)
    `
    )
    .eq("usuario_id", user.id)
    .order("criado_em", { ascending: false });

  return (
    <div
      className="container"
      style={{
        paddingTop: "var(--espaco-xl)",
        paddingBottom: "var(--espaco-3xl)",
        maxWidth: "800px",
      }}
    >
      <h2 style={{ marginBottom: "var(--espaco-xs)" }}>Meus Ingressos</h2>
      <p
        className="texto-secundario texto-pequeno"
        style={{ marginBottom: "var(--espaco-xl)" }}
      >
        Seus ingressos comprados. Apresente o QR Code na entrada do evento.
      </p>

      {ingressos && ingressos.length > 0 ? (
        <div className="flex-col gap-md">
          {ingressos.map((ingresso) => {
            const evento = ingresso.eventos as unknown as {
              id: string;
              titulo: string;
              data_inicio: string;
              local_nome: string | null;
              local_cidade: string | null;
              ingressos_transferiveis: boolean;
              organizadoras: { nome: string; slug: string };
            };
            const lote = ingresso.lotes as unknown as {
              nome: string;
              preco: number;
            };

            return (
              <CardIngresso 
                key={ingresso.id} 
                ingresso={ingresso} 
                evento={evento} 
                lote={lote} 
              />
            );
          })}
        </div>
      ) : (
        <div className="vazio">
          <div className="vazio-icone">🎫</div>
          <h3 className="vazio-titulo">Nenhum ingresso</h3>
          <p className="vazio-descricao">
            Você ainda não comprou nenhum ingresso. Explore os eventos disponíveis!
          </p>
          <a href="/" className="btn btn-primario">
            Explorar Eventos
          </a>
        </div>
      )}
    </div>
  );
}
