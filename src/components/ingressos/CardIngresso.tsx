"use client";

import { useState } from "react";
import QRCode from "react-qr-code";
import { formatarDataHora, formatarCPF, classePorStatus } from "@/lib/utils";

interface CardIngressoProps {
  ingresso: any;
  evento: any;
  lote: any;
}

export default function CardIngresso({ ingresso, evento, lote }: CardIngressoProps) {
  const [modalAberto, setModalAberto] = useState(false);

  const StatusBadge = () => (
    <span className={`badge ${classePorStatus(ingresso.status || "ativo")}`}>
      {ingresso.status}
    </span>
  );

  return (
    <>
      <div 
        className="card" 
        style={{ cursor: "pointer", transition: "transform 0.2s ease" }}
        onClick={() => setModalAberto(true)}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        <div className="card-corpo" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <div className="flex-between" style={{ marginBottom: "var(--espaco-sm)" }}>
            <StatusBadge />
            <span className="texto-xs texto-terciario">{lote?.nome}</span>
          </div>

          <div style={{ display: "flex", gap: "var(--espaco-md)", alignItems: "center", marginBottom: "var(--espaco-md)" }}>
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <h4 style={{ marginBottom: "var(--espaco-xs)", fontSize: "1.1rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{evento?.titulo}</h4>
              <p className="texto-secundario texto-pequeno">
                📅 {evento?.data_inicio ? formatarDataHora(evento.data_inicio) : ""}
              </p>
              {evento?.local_nome && (
                <p className="texto-terciario texto-xs" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  📍 {[evento.local_nome, evento.local_cidade].filter(Boolean).join(", ")}
                </p>
              )}
            </div>

            {/* Minimap do QR Code (Sempre à Direita) */}
            <div
              style={{
                width: "80px",
                height: "80px",
                background: "white",
                borderRadius: "var(--raio-md)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "6px",
                flexShrink: 0,
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
              }}
            >
              <QRCode 
                value={ingresso.codigo_qr || ""} 
                size={68}
                style={{ height: "auto", maxWidth: "100%", width: "100%" }}
              />
            </div>
          </div>

          <hr className="divider" style={{ margin: "0 0 var(--espaco-sm) 0" }} />
          
          <div style={{ marginBottom: "var(--espaco-md)" }}>
             <p className="texto-xs texto-terciario" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                Titular: {ingresso.nome_titular} • CPF: {formatarCPF(ingresso.cpf_titular)}
              </p>
          </div>

          <div style={{ display: "flex", gap: "var(--espaco-sm)", marginTop: "var(--espaco-xs)" }}>
            {ingresso.status === "ativo" && evento?.ingressos_transferiveis !== false && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href = `/transferir?ingresso=${ingresso.id}`;
                }}
                className="btn btn-fantasma btn-sm"
                style={{ flex: "0 0 auto", display: "flex", justifyContent: "center", alignItems: "center", gap: "6px", width: "110px" }}
              >
                <span style={{ fontSize: "1rem" }}>🔄</span> Transferir
              </button>
            )}
            <button
                className="btn btn-primario btn-sm"
                style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", gap: "6px" }}
              >
                <span>🎟️</span> Exibir Bilhete
            </button>
          </div>
        </div>
      </div>

      {modalAberto && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9999,
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "var(--espaco-lg)"
          }}
          onClick={() => setModalAberto(false)}
        >
          <div
            style={{
              background: "var(--cor-fundo-cartao)",
              width: "100%",
              maxWidth: "420px",
              borderRadius: "var(--raio-xl)",
              overflow: "hidden",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
              display: "flex",
              flexDirection: "column",
              animation: "slideUp 0.3s ease-out"
            }}
            onClick={(e) => e.stopPropagation()} // block escape
          >
            {/* Header do Ingresso Modal */}
            <div style={{ 
               padding: "var(--espaco-lg)",
               background: "var(--gradiente-primario)",
               color: "white",
               textAlign: "center",
               position: "relative"
            }}>
                <button 
                  onClick={() => setModalAberto(false)}
                  style={{
                      position: "absolute",
                      right: "16px",
                      top: "16px",
                      background: "rgba(255,255,255,0.2)",
                      border: "none",
                      color: "white",
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      cursor: "pointer",
                      fontSize: "1.1rem"
                  }}
                >
                    ✕
                </button>
               <h3 style={{ marginBottom: "var(--espaco-xs)" }}>{evento?.titulo}</h3>
               <p style={{ opacity: 0.9, fontSize: "0.85rem" }}>
                 {evento?.data_inicio ? formatarDataHora(evento.data_inicio) : ""}
               </p>
               <div style={{ marginTop: "var(--espaco-sm)", display: "inline-block" }}>
                 <span style={{ 
                   background: "white", color: "var(--cor-primaria)", 
                   padding: "2px 8px", borderRadius: "12px", 
                   fontWeight: "bold", fontSize: "0.75rem",
                   textTransform: "uppercase"
                 }}>
                   {lote?.nome}
                 </span>
               </div>
            </div>

            {/* Area Branca Foco QR */}
            <div style={{ 
                background: "white", 
                padding: "var(--espaco-xl)", 
                display: "flex",
                flexDirection: "column",
                alignItems: "center"
            }}>
               <div style={{
                   width: "250px",
                   height: "250px",
                   marginBottom: "var(--espaco-md)"
               }}>
                  <QRCode 
                     value={ingresso.codigo_qr || ""} 
                     size={250}
                     level="H"
                     style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                  />
               </div>
               <p style={{ 
                   fontFamily: "monospace", 
                   color: "#666", 
                   fontSize: "0.85rem",
                   letterSpacing: "2px"
               }}>
                  {ingresso.codigo_qr?.split("-")[0].toUpperCase()}
               </p>
            </div>

            {/* Footer Dados Titular */}
            <div style={{ padding: "var(--espaco-lg)", borderTop: "1px dashed var(--cor-borda)" }}>
                <div style={{ marginBottom: "var(--espaco-sm)" }}>
                   <p className="texto-xs texto-terciario" style={{ textTransform: "uppercase" }}>Títular do Ingresso</p>
                   <p style={{ fontWeight: 600, fontSize: "1.1rem" }}>{ingresso.nome_titular}</p>
                </div>
                <div className="flex-between">
                   <div>
                       <p className="texto-xs texto-terciario" style={{ textTransform: "uppercase" }}>Documento</p>
                       <p className="texto-secundario">{formatarCPF(ingresso.cpf_titular)}</p>
                   </div>
                   <div style={{ textAlign: "right" }}>
                       <p className="texto-xs texto-terciario" style={{ textTransform: "uppercase" }}>Status</p>
                       <StatusBadge />
                   </div>
                </div>
            </div>
          </div>
        </div>
      )}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </>
  );
}
