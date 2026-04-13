"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { gerarSlug } from "@/lib/utils";

export default function NovaOrganizadoraPage() {
  const router = useRouter();
  const supabase = createClient();

  const [nome, setNome] = useState("");
  const [documento, setDocumento] = useState("");
  const [tipoDocumento, setTipoDocumento] = useState<"cpf" | "cnpj">("cnpj");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [descricao, setDescricao] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!nome.trim() || !documento.trim()) {
      setErro("Nome e documento são obrigatórios.");
      return;
    }

    setCarregando(true);

    const slug = gerarSlug(nome);

    const { error } = await supabase.from("organizadoras").insert({
      nome: nome.trim(),
      slug,
      documento: documento.replace(/\D/g, ""),
      tipo_documento: tipoDocumento,
      email_contato: email || null,
      telefone_contato: telefone || null,
      descricao: descricao || null,
    });

    if (error) {
      if (error.message.includes("slug")) {
        setErro("Já existe uma organizadora com esse nome. Tente outro.");
      } else {
        setErro(error.message);
      }
      setCarregando(false);
      return;
    }

    router.push("/painel");
    router.refresh();
  }

  return (
    <div style={{ maxWidth: "600px" }}>
      <Link
        href="/painel"
        className="btn btn-fantasma btn-sm"
        style={{ marginBottom: "var(--espaco-lg)" }}
      >
        ← Voltar
      </Link>

      <h2 style={{ marginBottom: "var(--espaco-xs)" }}>Nova Organizadora</h2>
      <p
        className="texto-secundario texto-pequeno"
        style={{ marginBottom: "var(--espaco-xl)" }}
      >
        Crie uma empresa para começar a vender ingressos. Você será
        automaticamente o Master.
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-grupo">
          <label htmlFor="nome" className="form-label">
            Nome da Organizadora *
          </label>
          <input
            id="nome"
            type="text"
            className="form-input"
            placeholder="Ex: Eventos XYZ"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
          {nome && (
            <span className="form-hint">
              URL: ingressou.com.br/<strong>{gerarSlug(nome)}</strong>
            </span>
          )}
        </div>

        <div
          className="grid-responsivo"
          style={{
            gridTemplateColumns: "140px 1fr",
          }}
        >
          <div className="form-grupo">
            <label htmlFor="tipoDoc" className="form-label">
              Tipo *
            </label>
            <select
              id="tipoDoc"
              className="form-select"
              value={tipoDocumento}
              onChange={(e) =>
                setTipoDocumento(e.target.value as "cpf" | "cnpj")
              }
            >
              <option value="cnpj">CNPJ</option>
              <option value="cpf">CPF</option>
            </select>
          </div>
          <div className="form-grupo">
            <label htmlFor="documento" className="form-label">
              {tipoDocumento === "cnpj" ? "CNPJ" : "CPF"} *
            </label>
            <input
              id="documento"
              type="text"
              className="form-input"
              placeholder={
                tipoDocumento === "cnpj"
                  ? "00.000.000/0000-00"
                  : "000.000.000-00"
              }
              value={documento}
              onChange={(e) => setDocumento(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-grupo">
          <label htmlFor="emailOrg" className="form-label">
            E-mail de Contato
          </label>
          <input
            id="emailOrg"
            type="email"
            className="form-input"
            placeholder="contato@empresa.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-grupo">
          <label htmlFor="telefoneOrg" className="form-label">
            Telefone
          </label>
          <input
            id="telefoneOrg"
            type="tel"
            className="form-input"
            placeholder="(00) 00000-0000"
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
          />
        </div>

        <div className="form-grupo">
          <label htmlFor="descricaoOrg" className="form-label">
            Descrição
          </label>
          <textarea
            id="descricaoOrg"
            className="form-textarea"
            placeholder="Fale sobre sua empresa..."
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          />
        </div>

        {erro && (
          <div
            className="form-erro"
            style={{
              background: "var(--cor-erro-bg)",
              padding: "var(--espaco-sm) var(--espaco-md)",
              borderRadius: "var(--raio-md)",
            }}
          >
            {erro}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primario btn-full btn-lg"
          disabled={carregando}
        >
          {carregando ? (
            <>
              <span className="loading-spinner" /> Criando...
            </>
          ) : (
            "Criar Organizadora"
          )}
        </button>
      </form>
    </div>
  );
}
