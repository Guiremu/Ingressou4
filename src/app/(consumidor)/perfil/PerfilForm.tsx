"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface PerfilFormProps {
  perfil: any;
  email: string;
}

export default function PerfilForm({ perfil, email }: PerfilFormProps) {
  const supabase = createClient();
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    nome_completo: perfil.nome_completo || "",
    cpf: perfil.cpf || "",
    telefone: perfil.telefone || "",
    data_nascimento: perfil.data_nascimento || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let newValue = value;

    // Máscara básica CPF
    if (name === "cpf") {
      newValue = value.replace(/\D/g, "").slice(0, 11);
      newValue = newValue.replace(/(\d{3})(\d)/, "$1.$2");
      newValue = newValue.replace(/(\d{3})(\d)/, "$1.$2");
      newValue = newValue.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    }
    
    // Máscara básica celular BR
    if (name === "telefone") {
      newValue = value.replace(/\D/g, "").slice(0, 11);
      newValue = newValue.replace(/^(\d{2})(\d)/g, "($1) $2");
      newValue = newValue.replace(/(\d)(\d{4})$/, "$1-$2");
    }

    setFormData({ ...formData, [name]: newValue });
    setSalvo(false);
  };

  const handleSairConta = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    router.refresh();
    router.push("/");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErro(null);

    const cpfUnmasked = formData.cpf.replace(/\D/g, "");
    
    // Update no backend
    const { error } = await supabase
      .from("usuarios")
      .update({
        nome_completo: formData.nome_completo,
        cpf: cpfUnmasked.length === 11 ? cpfUnmasked : formData.cpf,
        telefone: formData.telefone.replace(/\D/g, ""),
        data_nascimento: formData.data_nascimento || null,
        atualizado_em: new Date().toISOString()
      })
      .eq("id", perfil.id);

    setLoading(false);

    if (error) {
      setErro("Houve um problema ao salvar os dados. Tente mais tarde.");
      console.error(error);
    } else {
      setSalvo(true);
      setTimeout(() => setSalvo(false), 3000);
      router.refresh();
    }
  };

  const iniciais = (formData.nome_completo || "U")
    .split(" ")
    .slice(0, 2)
    .map((n: string) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--espaco-lg)", marginBottom: "var(--espaco-2xl)" }}>
        <div style={{
          width: 80, height: 80, borderRadius: "50%", background: "var(--gradiente-primario)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.8rem", fontWeight: "bold", border: "3px solid var(--cor-superficie)"
        }}>
          {iniciais}
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: "1.2rem" }}>{formData.nome_completo || "Usuário"}</h3>
          <p className="texto-secundario">{email}</p>
        </div>
      </div>

      {erro && (
        <div className="alerta" style={{ background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", marginBottom: "var(--espaco-lg)" }}>
          {erro}
        </div>
      )}

      {salvo && (
        <div className="alerta" style={{ background: "rgba(34, 197, 94, 0.1)", color: "#22c55e", marginBottom: "var(--espaco-lg)" }}>
          Perfil atualizado com sucesso!
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "var(--espaco-xl)", marginTop: "var(--espaco-lg)" }}>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <label className="form-label" style={{ fontWeight: 600 }}>Nome Completo</label>
          <input 
            type="text" 
            name="nome_completo"
            style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "1px solid var(--cor-borda)", background: "var(--cor-fundo)" }}
            placeholder="Como devemos lhe chamar"
            value={formData.nome_completo}
            onChange={handleChange}
            required
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <label className="form-label" style={{ fontWeight: 600 }}>Endereço de E-mail</label>
          <input 
            type="email" 
            style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "1px solid var(--cor-borda)", background: "var(--cor-superficie)", color: "var(--cor-texto-secundario)", opacity: 0.7 }}
            value={email}
            disabled 
            readOnly
          />
          <span className="texto-terciario texto-xs">
            O e-mail é definitivo e atrelado aos seus ingressos.
          </span>
        </div>

        <div className="grid-layout" style={{ gridTemplateColumns: "1fr 1fr", gap: "var(--espaco-xl)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label className="form-label" style={{ fontWeight: 600 }}>CPF</label>
            <input 
              type="text" 
              name="cpf"
              style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "1px solid var(--cor-borda)", background: "var(--cor-fundo)" }}
              placeholder="000.000.000-00"
              value={formData.cpf}
              onChange={handleChange}
            />
          </div>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label className="form-label" style={{ fontWeight: 600 }}>Telefone Celular</label>
            <input 
              type="text" 
              name="telefone"
              style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "1px solid var(--cor-borda)", background: "var(--cor-fundo)" }}
              placeholder="(00) 00000-0000"
              value={formData.telefone}
              onChange={handleChange}
            />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <label className="form-label" style={{ fontWeight: 600 }}>Data de Nascimento</label>
          <input 
            type="date" 
            name="data_nascimento"
            style={{ width: "100%", maxWidth: "250px", padding: "14px", borderRadius: "12px", border: "1px solid var(--cor-borda)", background: "var(--cor-fundo)" }}
            value={formData.data_nascimento}
            onChange={handleChange}
          />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "var(--espaco-xl)", paddingTop: "var(--espaco-lg)", borderTop: "1px solid var(--cor-borda)" }}>
          <button 
            type="button" 
            className="btn btn-fantasma"
            style={{ color: "#ef4444" }}
            onClick={handleSairConta}
            disabled={loading}
          >
            Sair da Conta
          </button>
          
          <button type="submit" className="btn btn-primario" disabled={loading}>
            {loading ? "Salvando..." : "Salvar Alterações"}
          </button>
        </div>
      </form>
    </div>
  );
}
