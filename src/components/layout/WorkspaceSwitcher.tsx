"use client";

import { useRouter } from "next/navigation";

interface WorkspaceSwitcherProps {
  organizadoras: {
    id: string;
    nome: string;
    cargo: string;
  }[];
  ativaId: string;
}

export default function WorkspaceSwitcher({
  organizadoras,
  ativaId,
}: WorkspaceSwitcherProps) {
  const router = useRouter();

  if (!organizadoras || organizadoras.length === 0) return null;

  // Se houver apenas uma, exibe o nome estático (como estava antes)
  if (organizadoras.length === 1) {
    return (
      <div className="workspace-switcher" style={{ marginBottom: "var(--espaco-lg)" }}>
        <div className="workspace-switcher-nome">{organizadoras[0].nome}</div>
        <div className="workspace-switcher-cargo">
          {organizadoras[0].cargo === "master" ? "👑 Master" : "👤 Colaborador"}
        </div>
      </div>
    );
  }

  // Se houver múltiplas, exibe seletor de dropdown
  return (
    <div style={{ marginBottom: "var(--espaco-lg)", padding: "0 var(--espaco-md)" }}>
      <label className="texto-xs texto-terciario" style={{ marginBottom: "var(--espaco-xs)", display: "block" }}>
        Navegando como:
      </label>
      <select
        value={ativaId}
        onChange={(e) => {
          document.cookie = `ingressou_org_ativa=${e.target.value}; path=/; max-age=31536000`;
          router.push("/painel");
          router.refresh();
        }}
        className="form-input"
        style={{ width: "100%", paddingRight: "10px", fontSize: "0.9rem" }}
      >
        {organizadoras.map((org) => (
          <option key={org.id} value={org.id}>
            {org.nome} ({org.cargo})
          </option>
        ))}
      </select>
    </div>
  );
}
