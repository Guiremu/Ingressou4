"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface Props {
  orgId: string;
  preloadedData: {
    descricao: string | null;
    logo_url: string | null;
    banner_url: string | null;
    telefone_contato: string | null;
    email_contato: string | null;
    nome: string;
    slug: string;
  };
}

export default function ConfiguracoesForm({ orgId, preloadedData }: Props) {
  const supabase = createClient();

  const [form, setForm] = useState({
    descricao: preloadedData.descricao || "",
    logo_url: preloadedData.logo_url || "",
    banner_url: preloadedData.banner_url || "",
    telefone_contato: preloadedData.telefone_contato || "",
    email_contato: preloadedData.email_contato || "",
  });

  const [carregando, setCarregando] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro", texto: string } | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, tipo: 'logo' | 'banner') => {
    const file = event.target.files?.[0];
    if (!file) return;

    setMensagem(null);
    const setUploadStatus = tipo === 'logo' ? setUploadingLogo : setUploadingBanner;
    setUploadStatus(true);

    const extensao = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `org_${orgId}/${tipo}_${Date.now()}.${extensao}`;

    const { data, error } = await supabase.storage
      .from("midias")
      .upload(filePath, file, { cacheControl: "3600", upsert: true });

    if (error) {
       setMensagem({ tipo: "erro", texto: "Falha ao enviar arquivo: " + error.message });
       setUploadStatus(false);
       return;
    }

    if (data) {
       const urlPath = supabase.storage.from("midias").getPublicUrl(filePath).data.publicUrl;
       setForm(prev => ({ ...prev, [tipo === 'logo' ? 'logo_url' : 'banner_url']: urlPath }));
    }

    setUploadStatus(false);
  };

  async function handleGravar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setMensagem(null);

    const { error } = await supabase
      .from("organizadoras")
      .update({
        descricao: form.descricao.trim(),
        logo_url: form.logo_url.trim() || null,
        banner_url: form.banner_url.trim() || null,
        telefone_contato: form.telefone_contato.trim() || null,
        email_contato: form.email_contato.trim() || null,
        atualizado_em: new Date().toISOString(),
      })
      .eq("id", orgId);

    if (error) {
      setMensagem({ tipo: "erro", texto: error.message });
    } else {
      setMensagem({ tipo: "sucesso", texto: "Vitrine atualizada com sucesso! Seus clientes já podem ver." });
    }
    
    setCarregando(false);
  }

  return (
    <form onSubmit={handleGravar} style={{ display: "flex", flexDirection: "column", gap: "var(--espaco-2xl)" }}>
      {mensagem && (
        <div
          className="alerta"
          style={{
            borderColor: mensagem.tipo === "sucesso" ? "#22c55e" : "#ef4444",
            background: mensagem.tipo === "sucesso" ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
            color: mensagem.tipo === "sucesso" ? "#22c55e" : "#ef4444",
          }}
        >
          {mensagem.texto}
        </div>
      )}

      {/* Aparência da Vitrine */}
      <div className="card">
        <div className="card-header">
          <h4 style={{ fontSize: "1.1rem" }}>Aparência da Vitrine Pública</h4>
          <p className="texto-terciario texto-pequeno">O rosto da sua organizadora nos materiais.</p>
        </div>
        <div className="card-corpo" style={{ display: "flex", flexDirection: "column", gap: "var(--espaco-xl)", paddingTop: "var(--espaco-md)" }}>
          
          <div className="grid-responsivo" style={{ gap: "var(--espaco-xl)" }}>
            
            {/* Foto de Logo */}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label className="form-label" style={{ fontWeight: 600 }}>Logotipo / Ícone</label>
              
              <div style={{ display: "flex", alignItems: "center", gap: "var(--espaco-md)" }}>
                <div style={{ 
                  width: "80px", height: "80px", borderRadius: "16px", border: "1px dashed var(--cor-borda)", 
                  background: form.logo_url ? `url(${form.logo_url}) center/cover` : "var(--cor-superficie)", 
                  flexShrink: 0 
                }} />
                
                <div style={{ flex: 1 }}>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={(e) => handleFileUpload(e, 'logo')}
                    style={{ display: "none" }}
                    id="upload-logo"
                  />
                  <label 
                    htmlFor="upload-logo" 
                    className="btn btn-secundario btn-sm"
                    style={{ cursor: "pointer", display: "inline-block", pointerEvents: uploadingLogo ? "none" : "auto", opacity: uploadingLogo ? 0.6 : 1 }}
                  >
                    {uploadingLogo ? "Enviando..." : "📤 Enviar Nova Imagem"}
                  </label>
                  <p className="texto-xs texto-terciario" style={{ marginTop: "6px" }}>PNG ou JPG quadrático, aprox. 400x400px.</p>
                </div>
              </div>
            </div>

            {/* Banner de Capa */}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label className="form-label" style={{ fontWeight: 600 }}>Banner de Capa</label>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--espaco-sm)" }}>
                {form.banner_url && (
                  <div style={{ 
                    width: "100%", height: "90px", borderRadius: "12px", border: "1px solid var(--cor-borda)", 
                    background: `url(${form.banner_url}) center/cover` 
                   }} />
                )}
                
                <div>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={(e) => handleFileUpload(e, 'banner')}
                    style={{ display: "none" }}
                    id="upload-banner"
                  />
                  <label 
                    htmlFor="upload-banner" 
                    className="btn btn-secundario btn-sm"
                    style={{ cursor: "pointer", display: "inline-block", pointerEvents: uploadingBanner ? "none" : "auto", opacity: uploadingBanner ? 0.6 : 1 }}
                  >
                    {uploadingBanner ? "Enviando Fundo..." : "🖼️ Substituir Banner"}
                  </label>
                  <p className="texto-xs texto-terciario" style={{ marginTop: "6px" }}>Resolução ultrawide recomendada, 1200x400px.</p>
                </div>
              </div>
            </div>

          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px", borderTop: "1px solid var(--cor-borda)", paddingTop: "var(--espaco-lg)" }}>
            <label className="form-label" style={{ fontWeight: 600 }}>Sobre a Organizadora (Apresentação)</label>
            <textarea
              style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "1px solid var(--cor-borda)", background: "var(--cor-fundo)", minHeight: "130px", resize: "vertical" }}
              placeholder="Escreva algo interessante que atraia as pessoas para seus eventos. História, credibilidade, valores da marca..."
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Contatos */}
      <div className="card">
        <div className="card-header">
          <h4 style={{ fontSize: "1.1rem" }}>Contatos & Suporte</h4>
        </div>
        <div className="card-corpo grid-responsivo" style={{ gap: "var(--espaco-xl)", paddingTop: "var(--espaco-md)" }}>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label className="form-label" style={{ fontWeight: 600 }}>E-mail de Suporte ao Público</label>
            <input
              type="email"
              style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "1px solid var(--cor-borda)", background: "var(--cor-fundo)" }}
              placeholder="contato@empresa.com"
              value={form.email_contato}
              onChange={(e) => setForm({ ...form, email_contato: e.target.value })}
            />
          </div>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label className="form-label" style={{ fontWeight: 600 }}>Telefone / WhatsApp Comercial</label>
            <input
              type="text"
              style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "1px solid var(--cor-borda)", background: "var(--cor-fundo)" }}
              placeholder="(11) 99999-9999"
              value={form.telefone_contato}
              onChange={(e) => setForm({ ...form, telefone_contato: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Ações */}
      <div style={{ display: "flex", gap: "var(--espaco-md)", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--espaco-3xl)" }}>
        <a href={`/${preloadedData.slug}`} target="_blank" className="btn btn-fantasma" style={{ color: "var(--cor-texto-terciario)" }}>
           👁️ Visitar Vitrine
        </a>
        <button type="submit" className="btn btn-primario lg" disabled={carregando || uploadingBanner || uploadingLogo}>
          {carregando ? "Aplicando..." : "Salvar Configurações"}
        </button>
      </div>

    </form>
  );
}
