import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Metadata } from "next";
import PerfilForm from "./PerfilForm";

export const metadata: Metadata = {
  title: "Meu Perfil | Ingressou",
  description: "Visualize e edite suas informações pessoais.",
};

export default async function PerfilPage() {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?redirect=/perfil");
  }

  // Buscar informações estendidas do usuário
  const { data: perfil } = await supabase
    .from("usuarios")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!perfil) {
    return (
      <div className="container" style={{ padding: "var(--espaco-3xl) 0" }}>
        Aviso: Conta pública em processamento, retorne mais tarde.
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "var(--espaco-3xl) 0" }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        
        <div style={{ marginBottom: "var(--espaco-2xl)" }}>
          <h1 style={{ fontSize: "2rem", marginBottom: "var(--espaco-xs)" }}>Meu Perfil</h1>
          <p className="texto-secundario">Gerencie suas informações cadastrais da plataforma.</p>
        </div>

        <div className="card">
          <div className="card-corpo" style={{ padding: "var(--espaco-xl)" }}>
             <PerfilForm perfil={perfil} email={user.email || ""} />
          </div>
        </div>

      </div>
    </div>
  );
}
