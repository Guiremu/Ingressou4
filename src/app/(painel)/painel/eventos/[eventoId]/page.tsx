import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import EditarEventoForm from "./EditarEventoForm";
import { getMembroAtivo } from "@/lib/server-utils";

interface PageProps {
  params: Promise<{ eventoId: string }>;
}

export const metadata = { title: "Editar Evento | Ingressou" };

export default async function EditarEventoPage({ params }: PageProps) {
  const { eventoId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Buscar evento com lotes
  const { data: evento, error } = await supabase
    .from("eventos")
    .select(
      `
      *,
      organizadoras!inner(id, nome, slug),
      lotes(id, nome, descricao, preco, quantidade_total, quantidade_vendida, ativo, ordem)
    `
    )
    .eq("id", eventoId)
    .single();

  if (error || !evento) notFound();

  // Verificar se usuário é membro da organizadora
  const membro = await getMembroAtivo(supabase, user.id);

  if (!membro || membro.organizadora_id !== evento.organizadora_id) notFound();

  const org = evento.organizadoras as unknown as { id: string; nome: string; slug: string };
  const lotes = (evento.lotes as Array<{
    id: string; nome: string; descricao: string | null;
    preco: number; quantidade_total: number; quantidade_vendida: number | null;
    ativo: boolean | null; ordem: number | null;
  }>)?.sort((a, b) => (a.ordem || 0) - (b.ordem || 0)) || [];

  return (
    <EditarEventoForm
      evento={{ ...evento, status: evento.status || "rascunho" } as any}
      lotes={lotes}
      orgNome={org.nome}
      isMaster={membro.cargo === "master" || membro.cargo === "admin"}
    />
  );
}
