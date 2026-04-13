import { Database } from "@/types/database";
import { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export async function getMembroAtivo(supabase: SupabaseClient<Database>, userId: string) {
  const cookieStore = await cookies();
  const orgAtivaId = cookieStore.get("ingressou_org_ativa")?.value;

  let query = supabase
    .from("membros_organizadora")
    .select(`
      id, cargo, organizadora_id, 
      organizadoras ( id, nome, slug, logo_url )
    `)
    .eq("usuario_id", userId)
    .eq("ativo", true);
    
  if (orgAtivaId) {
    query = query.eq("organizadora_id", orgAtivaId);
  }
  
  // Pegando ativo OU o fallback caso o cookie n exista/esteja invalido
  let { data: membro } = await query.limit(1).single();

  if (!membro && orgAtivaId) {
    const { data: fallback } = await supabase
      .from("membros_organizadora")
      .select(`
        id, cargo, organizadora_id, 
        organizadoras ( id, nome, slug, logo_url )
      `)
      .eq("usuario_id", userId)
      .eq("ativo", true)
      .limit(1)
      .single();
    
    membro = fallback;
  }
  
  return membro;
}
