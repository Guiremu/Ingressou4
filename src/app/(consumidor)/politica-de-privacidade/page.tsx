import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidade | Ingressou",
  description: "Política de privacidade e proteção de dados da plataforma.",
};

export default function PoliticaPage() {
  return (
    <div className="container" style={{ padding: "var(--espaco-3xl) 0" }}>
      <h1 style={{ marginBottom: "var(--espaco-xl)", textAlign: "center" }}>
        Política de Privacidade
      </h1>
      
      <div className="card" style={{ padding: "var(--espaco-2xl)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--espaco-md)", lineHeight: 1.6 }}>
          <p className="texto-secundario"><strong>Última atualização:</strong> {new Date().toLocaleDateString('pt-BR')}</p>
          
          <h3 style={{ marginTop: "var(--espaco-md)" }}>1. Coleta de Dados</h3>
          <p className="texto-secundario">
            Para prover nossos serviços, coletamos as seguintes informações: <br />
            - <strong>Informações Cadastrais:</strong> Nome completo, CPF, E-mail e Telefone. Requisitados obrigatoriamente para finalidades financeiras via Split de pagamentos PIX/Cartão e confecção de ingressos nominais. <br />
            - <strong>Dados de Acesso:</strong> Protocolo de Internet (IP), tipo de navegador, sistema operacional e interações ao navegar no sistema para motivos profiláticos.
          </p>

          <h3 style={{ marginTop: "var(--espaco-md)" }}>2. Uso de Dados Pessoais</h3>
          <p className="texto-secundario">
            Os dados pessoais dos usuários não são vendidos ou convertidos em capital por parceiros terceiros. Eles são compartilhados apenas e estritamente com os referenciados abaixo:
            <br />• <strong>O Organizador do Evento:</strong> Quando você adquire um ingresso, o Produtor daquele evento acessa seu Nome e E-mail, apenas do escopo dos ingressos atrelados.
            <br />• <strong>O Gateway de Pagamento:</strong> Processadores financeiros que exigem seu cadastro cível (CPF e afins) para emitir as requisições de pagamento conforme estipuladas pelas regulamentações do Banco Central (PIX e Liquidações).
          </p>

          <h3 style={{ marginTop: "var(--espaco-md)" }}>3. Armazenamento e Segurança</h3>
          <p className="texto-secundario">
            Os dados sensíveis fornecidos são criptografados in-transit (enviados com certificados SSL) e armazenados em bancos de dados confidenciais (Supabase) sob controle estrito de regras de RLS (Database Object Rules). Empregamos senhas hash (Scrypt) baseados nas premissas de melhores infraestruturas globais.
          </p>

          <h3 style={{ marginTop: "var(--espaco-md)" }}>4. Cookies e Rastreadores</h3>
          <p className="texto-secundario">
            Utilizamos sessões e Identificadores de Autenticação (Cookies) vitais para manter você conectado durante toda a compra ou manuseio de Painel, além de cookies estruturais para carregar suas preferências (Ex: Acessar último evento cadastrado).
          </p>

          <h3 style={{ marginTop: "var(--espaco-md)" }}>5. Seus Direitos (LGPD)</h3>
          <p className="texto-secundario">
            Você possui transparência em relação aos dados salvos conosco. Poderá solicitar a extração ou eliminação de seus dados, contanto que não haja litígio pendente em transações passíveis de Chargeback via operadora sob os limites legais do Brasil. Solicite revisões enviando requisição formal.
          </p>
        </div>
      </div>
    </div>
  );
}
