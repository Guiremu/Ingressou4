"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface MobileMenuButtonProps {
  isLoggedIn: boolean;
  nome: string;
  iniciais: string;
  ehProdutor: boolean;
}

export default function MobileMenuButton({
  isLoggedIn,
  nome,
  iniciais,
  ehProdutor,
}: MobileMenuButtonProps) {
  const [aberto, setAberto] = useState(false);
  const pathname = usePathname();

  // Fechar menu ao mudar de rota
  useEffect(() => {
    setAberto(false);
  }, [pathname]);

  // Travar scroll do body quando menu está aberto
  useEffect(() => {
    if (aberto) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [aberto]);

  return (
    <>
      <button
        className="menu-toggle"
        onClick={() => setAberto(!aberto)}
        aria-label={aberto ? "Fechar menu" : "Abrir menu"}
      >
        {aberto ? "✕" : "☰"}
      </button>

      {aberto && (
        <>
          <div
            className="mobile-nav-overlay"
            style={{ display: "block" }}
            onClick={() => setAberto(false)}
          />
          <div className="mobile-nav-panel">
            {isLoggedIn && (
              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "var(--espaco-sm)", 
                padding: "var(--espaco-md)",
                marginBottom: "var(--espaco-sm)",
                borderBottom: "1px solid var(--cor-borda)",
                paddingBottom: "var(--espaco-lg)",
              }}>
                <div className="avatar">{iniciais}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.9375rem" }}>{nome}</div>
                  <div className="texto-xs texto-terciario">Minha conta</div>
                </div>
              </div>
            )}

            <Link href="/" className="mobile-nav-link">
              🏠 Eventos
            </Link>
            
            {isLoggedIn ? (
              <>
                <Link href="/meus-ingressos" className="mobile-nav-link">
                  🎫 Meus Ingressos
                </Link>
                <Link href="/perfil" className="mobile-nav-link">
                  👤 Meu Perfil
                </Link>
                {ehProdutor && (
                  <Link href="/painel" className="mobile-nav-link">
                    📊 Painel do Produtor
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link href="/login" className="mobile-nav-link">
                  🔑 Entrar
                </Link>
                <Link href="/cadastro" className="mobile-nav-link" style={{ color: "var(--cor-primaria-light)" }}>
                  ✨ Cadastrar
                </Link>
              </>
            )}

            {/* Institucional (Termos) */}
            <div style={{ marginTop: "auto", borderTop: "1px solid var(--cor-borda)", paddingTop: "var(--espaco-lg)" }}>
              <Link href="/termos-de-uso" className="mobile-nav-link" style={{ fontSize: "0.85rem", padding: "8px var(--espaco-md)", color: "var(--cor-texto-terciario)" }}>
                📜 Termos de Uso
              </Link>
              <Link href="/politica-de-privacidade" className="mobile-nav-link" style={{ fontSize: "0.85rem", padding: "8px var(--espaco-md)", color: "var(--cor-texto-terciario)" }}>
                🔒 Política de Privacidade
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  );
}
