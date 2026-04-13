import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Termos de Uso | Ingressou",
  description: "Termos e condições de uso da plataforma Ingressou.",
};

export default function TermosPage() {
  return (
    <div className="container" style={{ padding: "var(--espaco-3xl) 0" }}>
      <h1 style={{ marginBottom: "var(--espaco-xl)", textAlign: "center" }}>
        Termos de Uso
      </h1>
      
      <div className="card" style={{ padding: "var(--espaco-2xl)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--espaco-md)", lineHeight: 1.6 }}>
          <p className="texto-secundario"><strong>Última atualização:</strong> {new Date().toLocaleDateString('pt-BR')}</p>
          
          <h3 style={{ marginTop: "var(--espaco-md)" }}>1. Aceitação dos Termos</h3>
          <p className="texto-secundario">
            Ao acessar e utilizar a plataforma Ingressou ("Plataforma"), você concorda em cumprir e sujeitar-se a estes Termos de Uso. Caso não concorde com qualquer parte destes termos, você não deve utilizar nossos serviços.
          </p>

          <h3 style={{ marginTop: "var(--espaco-md)" }}>2. Descrição do Serviço</h3>
          <p className="texto-secundario">
            A Ingressou atua primariamente como uma plataforma mediadora e tecnológica focada em fornecer ferramentas de "white-label" para Organizadores e Produtores de eventos criarem, gerenciarem e comercializarem ingressos online. Não somos produtores nem responsáveis pelo cumprimento real das atrações anunciadas.
          </p>

          <h3 style={{ marginTop: "var(--espaco-md)" }}>3. Responsabilidades do Usuário</h3>
          <p className="texto-secundario">
            O usuário (seja produtor ou consumidor) concorda em:
            <br />• Fornecer informações cadastrais completas e verdadeiras.
            <br />• Não utilizar a plataforma para atividades ilícitas, fraudulentas ou que violem direitos de terceiros.
            <br />• Manter a confidencialidade de suas credenciais de acesso.
          </p>

          <h3 style={{ marginTop: "var(--espaco-md)" }}>4. Papel do Organizador</h3>
          <p className="texto-secundario">
            As Organizadoras e Produtores que utilizam a Plataforma são inteiramente responsáveis pela execução dos eventos. 
            A Ingressou exime-se de qualquer responsabilidade referente ao adiamento, cancelamento, alteração de local, ou insatisfação em relação ao evento final.
          </p>

          <h3 style={{ marginTop: "var(--espaco-md)" }}>5. Pagamentos, Reembolsos e Taxas</h3>
          <p className="texto-secundario">
            Compras na plataforma são processadas por intermediadores de pagamento homologados (como o Efí Bank ou Mercado Pago).
            Os cancelamentos devem respeitar o Código de Defesa do Consumidor. Como a Ingressou repassa os valores de forma ágil aos Produtores, eventuais reembolsos fora do prazo legal garantido pela plataforma deverão ser negociados diretamente com a Organizadora do evento correspondente, em cuja vitrine o produto foi originado.
          </p>

          <h3 style={{ marginTop: "var(--espaco-md)" }}>6. Modificações</h3>
          <p className="texto-secundario">
            A Ingressou reserva-se o direito de atualizar estes termos a qualquer momento. Modificações substanciais serão comunicadas ativamente pela interface da plataforma. O uso contínuo implica em aceitação das novas regras.
          </p>

          <div style={{ marginTop: "var(--espaco-xl)", paddingTop: "var(--espaco-lg)", borderTop: "1px solid var(--cor-borda)", fontSize: "0.9rem" }}>
            <p className="texto-terciario">
              Para dúvidas adicionais relacionadas a fraudes, disputas ou conduta entre usuários, favor encaminhar evidências ao e-mail de suporte institucional (suporte@ingressou.com).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
