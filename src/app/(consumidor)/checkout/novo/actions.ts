"use server";

import { createClient } from "@/lib/supabase/server";

interface ItemPedido {
  lote_id: string;
  quantidade: number;
  nome_titular: string;
  cpf_titular: string;
}

interface MockCheckoutPayload {
  evento_id: string;
  metodo_pagamento: "pix" | "cartao";
  itens: ItemPedido[];
}

export async function processarCheckoutMock(payload: MockCheckoutPayload) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { sucesso: false, erro: "Usuário não autenticado." };
    }

    const { evento_id, metodo_pagamento, itens } = payload;

    // 1. Puxar margens e organizadora
    const { data: evento } = await supabase
      .from("eventos")
      .select("organizadora_id, organizadoras(margem_plataforma)")
      .eq("id", evento_id)
      .single();

    if (!evento) return { sucesso: false, erro: "Evento não encontrado." };
    const margem = (evento.organizadoras as any)?.margem_plataforma || 3.5;

    // 2. Criar pedido Base
    let valorBruto = 0;
    
    // Obter preços para somar e montar os chunks de itens
    const itensProcessados = await Promise.all(
      itens.map(async (item) => {
        const { data: lote } = await supabase
          .from("lotes")
          .select("preco")
          .eq("id", item.lote_id)
          .single();
        
        const prc = lote ? lote.preco : 0;
        valorBruto += prc * item.quantidade;

        return { ...item, preco_unitario: prc, subtotal: prc * item.quantidade };
      })
    );

    const taxa = Number(((valorBruto * margem) / 100).toFixed(2));
    const liquido = valorBruto - taxa;

    // INSERT DO PEDIDO
    const { data: pedido, error: pedErr } = await supabase
      .from("pedidos")
      .insert({
        usuario_id: user.id,
        evento_id: evento_id,
        organizadora_id: evento.organizadora_id,
        status: metodo_pagamento === "pix" ? "pendente" : "pago",
        valor_total: valorBruto,
        valor_taxa_plataforma: taxa,
        valor_custo_bancario: 0,
        valor_liquido_promoter: liquido,
        metodo_pagamento: metodo_pagamento,
      })
      .select("id")
      .single();

    if (pedErr || !pedido) throw new Error("Falha ao abrir fatura: " + pedErr?.message);

    // INSERT ITENS
    const { data: itensCriados, error: itnEr } = await supabase.from("itens_pedido").insert(
      itensProcessados.map((i) => ({
        pedido_id: pedido.id,
        lote_id: i.lote_id,
        nome_titular: i.nome_titular,
        cpf_titular: i.cpf_titular,
        preco_unitario: i.preco_unitario,
      }))
    ).select("id, lote_id");

    if (itnEr || !itensCriados) throw new Error("Falha ao registrar recibos dos itens: " + itnEr?.message);

    // MOCK SE PARTE É CARTAO E JA FOI PAGO
    if (metodo_pagamento === "cartao") {
      await gerarIngressosEAbaterLote(supabase, pedido.id, evento_id, user.id, itensProcessados, itensCriados);
      
      // Credito fantasma carteira...
      /* (Omitido para simplificar o MVP) */
    }

    return {
      sucesso: true,
      pedido_id: pedido.id,
      valorTotal: valorBruto,
    };
  } catch (error: any) {
    return { sucesso: false, erro: error.message };
  }
}

export async function confirmarPixMock(pedido_id: string, evento_id: string, itensProcessados: any[]) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { sucesso: false, erro: "Autenticação requerida" };

    await supabase.from("pedidos").update({ status: "pago" }).eq("id", pedido_id);
    
    // Buscar itens para amarrar os IDs
    const { data: itnc } = await supabase.from("itens_pedido").select("id, lote_id").eq("pedido_id", pedido_id);

    await gerarIngressosEAbaterLote(supabase, pedido_id, evento_id, user.id, itensProcessados, itnc || []);
    
    return { sucesso: true, ingressosCriados: itensProcessados.length }; // Retorno otimizado
  } catch (e: any) {
    return { sucesso: false, erro: e.message };
  }
}

async function gerarIngressosEAbaterLote(supabase: any, pedido_id: string, evento_id: string, usuario_id: string, itens: any[], itensCriados: any[]) {
  // Gerar ingressos p/ cada quantidade (1 p/ cada no payload do front)
  const ingressosPayload = itens.map((it) => {
    const itnId = itensCriados.find((ic) => ic.lote_id === it.lote_id)?.id;
    return {
      pedido_id,
      item_pedido_id: itnId,
      evento_id,
      lote_id: it.lote_id,
      usuario_id,
      nome_titular: it.nome_titular,
      cpf_titular: it.cpf_titular,
      codigo_qr: crypto.randomUUID(),
      status: "ativo"
    };
  });

  const { error: indGerr } = await supabase.from("ingressos").insert(ingressosPayload);
  if (indGerr) throw new Error("Erro Crítico gerando os tickets: " + indGerr.message);

  // Abater estoques de lote individualmente 
  for (const it of itens) {
    // Fazemos um update buscando qtd atual.. Como é mock MVP, pular safe lock do postgres.
    const { data: lite } = await supabase.from("lotes").select("quantidade_vendida").eq("id", it.lote_id).single();
    if (lite) {
      await supabase.from("lotes").update({
        quantidade_vendida: (lite.quantidade_vendida || 0) + it.quantidade
      }).eq("id", it.lote_id);
    }
  }
}
