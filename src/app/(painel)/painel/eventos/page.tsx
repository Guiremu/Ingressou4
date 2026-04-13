import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getMembroAtivo } from "@/lib/server-utils";
import { formatarDataHora } from "@/lib/utils";
import { classePorStatus } from "@/lib/utils";

export default async function EventosListaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const membro = await getMembroAtivo(supabase, user.id);

  let eventos: Array<{
    id: string;
    titulo: string;
    slug: string;
    status: string | null;
    data_inicio: string;
    categoria: string | null;
  }> = [];

  if (membro) {
    const { data } = await supabase
      .from("eventos")
      .select("id, titulo, slug, status, data_inicio, categoria")
      .eq("organizadora_id", membro.organizadora_id)
      .order("data_inicio", { ascending: false });
    eventos = data || [];
  }

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: "var(--espaco-xl)" }}>
        <div>
          <h2>Eventos</h2>
          <p className="texto-secundario texto-pequeno">
            Gerencie seus eventos
          </p>
        </div>
        <Link href="/painel/eventos/novo" className="btn btn-primario">
          + Novo Evento
        </Link>
      </div>

      {eventos.length > 0 ? (
        <div className="card">
          <div className="tabela-wrapper" style={{ border: "none" }}>
            <table className="tabela">
              <thead>
                <tr>
                  <th>Evento</th>
                  <th>Data</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {eventos.map((evento) => (
                  <tr key={evento.id}>
                    <td style={{ fontWeight: 600 }}>{evento.titulo}</td>
                    <td className="texto-secundario">
                      {formatarDataHora(evento.data_inicio)}
                    </td>
                    <td>
                      <span
                        className={`badge ${classePorStatus(
                          evento.status || "rascunho"
                        )}`}
                      >
                        {evento.status || "rascunho"}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`/painel/eventos/${evento.id}`}
                        className="btn btn-fantasma btn-sm"
                      >
                        Gerenciar
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="vazio">
          <div className="vazio-icone">📅</div>
          <h3 className="vazio-titulo">Nenhum evento</h3>
          <p className="vazio-descricao">
            Crie seu primeiro evento para começar a vender ingressos.
          </p>
          <Link href="/painel/eventos/novo" className="btn btn-primario">
            Criar Evento
          </Link>
        </div>
      )}
    </div>
  );
}
