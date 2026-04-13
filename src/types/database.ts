export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      carteira: {
        Row: {
          atualizado_em: string | null
          id: string
          organizadora_id: string
          saldo_bloqueado: number | null
          saldo_disponivel: number | null
          total_recebido: number | null
          total_sacado: number | null
        }
        Insert: {
          atualizado_em?: string | null
          id?: string
          organizadora_id: string
          saldo_bloqueado?: number | null
          saldo_disponivel?: number | null
          total_recebido?: number | null
          total_sacado?: number | null
        }
        Update: {
          atualizado_em?: string | null
          id?: string
          organizadora_id?: string
          saldo_bloqueado?: number | null
          saldo_disponivel?: number | null
          total_recebido?: number | null
          total_sacado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "carteira_organizadora_id_fkey"
            columns: ["organizadora_id"]
            isOneToOne: true
            referencedRelation: "organizadoras"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracoes_plataforma: {
        Row: {
          atualizado_em: string | null
          chave: string
          descricao: string | null
          valor: Json
        }
        Insert: {
          atualizado_em?: string | null
          chave: string
          descricao?: string | null
          valor: Json
        }
        Update: {
          atualizado_em?: string | null
          chave?: string
          descricao?: string | null
          valor?: Json
        }
        Relationships: []
      }
      convites: {
        Row: {
          aceito: boolean | null
          cargo: string
          convidado_por: string
          criado_em: string | null
          email: string
          expira_em: string | null
          id: string
          organizadora_id: string
          token: string
        }
        Insert: {
          aceito?: boolean | null
          cargo: string
          convidado_por: string
          criado_em?: string | null
          email: string
          expira_em?: string | null
          id?: string
          organizadora_id: string
          token?: string
        }
        Update: {
          aceito?: boolean | null
          cargo?: string
          convidado_por?: string
          criado_em?: string | null
          email?: string
          expira_em?: string | null
          id?: string
          organizadora_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "convites_convidado_por_fkey"
            columns: ["convidado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "convites_organizadora_id_fkey"
            columns: ["organizadora_id"]
            isOneToOne: false
            referencedRelation: "organizadoras"
            referencedColumns: ["id"]
          },
        ]
      }
      eventos: {
        Row: {
          aceita_cartao: boolean | null
          aceita_pix: boolean | null
          atualizado_em: string | null
          categoria: string | null
          criado_em: string | null
          data_fim: string | null
          data_inicio: string
          descricao: string | null
          id: string
          imagem_capa_url: string | null
          local_cep: string | null
          local_cidade: string | null
          local_endereco: string | null
          local_estado: string | null
          local_latitude: number | null
          local_longitude: number | null
          local_nome: string | null
          organizadora_id: string
          slug: string
          status: string | null
          titulo: string
        }
        Insert: {
          aceita_cartao?: boolean | null
          aceita_pix?: boolean | null
          atualizado_em?: string | null
          categoria?: string | null
          criado_em?: string | null
          data_fim?: string | null
          data_inicio: string
          descricao?: string | null
          id?: string
          imagem_capa_url?: string | null
          local_cep?: string | null
          local_cidade?: string | null
          local_endereco?: string | null
          local_estado?: string | null
          local_latitude?: number | null
          local_longitude?: number | null
          local_nome?: string | null
          organizadora_id: string
          slug: string
          status?: string | null
          titulo: string
        }
        Update: {
          aceita_cartao?: boolean | null
          aceita_pix?: boolean | null
          atualizado_em?: string | null
          categoria?: string | null
          criado_em?: string | null
          data_fim?: string | null
          data_inicio?: string
          descricao?: string | null
          id?: string
          imagem_capa_url?: string | null
          local_cep?: string | null
          local_cidade?: string | null
          local_endereco?: string | null
          local_estado?: string | null
          local_latitude?: number | null
          local_longitude?: number | null
          local_nome?: string | null
          organizadora_id?: string
          slug?: string
          status?: string | null
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "eventos_organizadora_id_fkey"
            columns: ["organizadora_id"]
            isOneToOne: false
            referencedRelation: "organizadoras"
            referencedColumns: ["id"]
          },
        ]
      }
      ingressos: {
        Row: {
          codigo_qr: string
          cpf_titular: string
          criado_em: string | null
          evento_id: string
          id: string
          item_pedido_id: string
          lote_id: string
          nome_titular: string
          pedido_id: string
          status: string | null
          transferido_de: string | null
          usuario_id: string
          utilizado_em: string | null
          validado_por: string | null
        }
        Insert: {
          codigo_qr: string
          cpf_titular: string
          criado_em?: string | null
          evento_id: string
          id?: string
          item_pedido_id: string
          lote_id: string
          nome_titular: string
          pedido_id: string
          status?: string | null
          transferido_de?: string | null
          usuario_id: string
          utilizado_em?: string | null
          validado_por?: string | null
        }
        Update: {
          codigo_qr?: string
          cpf_titular?: string
          criado_em?: string | null
          evento_id?: string
          id?: string
          item_pedido_id?: string
          lote_id?: string
          nome_titular?: string
          pedido_id?: string
          status?: string | null
          transferido_de?: string | null
          usuario_id?: string
          utilizado_em?: string | null
          validado_por?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ingressos_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingressos_item_pedido_id_fkey"
            columns: ["item_pedido_id"]
            isOneToOne: true
            referencedRelation: "itens_pedido"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingressos_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingressos_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingressos_transferido_de_fkey"
            columns: ["transferido_de"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingressos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ingressos_validado_por_fkey"
            columns: ["validado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      itens_pedido: {
        Row: {
          cpf_titular: string
          criado_em: string | null
          id: string
          lote_id: string
          nome_titular: string
          pedido_id: string
          preco_unitario: number
        }
        Insert: {
          cpf_titular: string
          criado_em?: string | null
          id?: string
          lote_id: string
          nome_titular: string
          pedido_id: string
          preco_unitario: number
        }
        Update: {
          cpf_titular?: string
          criado_em?: string | null
          id?: string
          lote_id?: string
          nome_titular?: string
          pedido_id?: string
          preco_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "itens_pedido_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "itens_pedido_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      lotes: {
        Row: {
          ativo: boolean | null
          criado_em: string | null
          data_fim_venda: string | null
          data_inicio_venda: string | null
          descricao: string | null
          evento_id: string
          id: string
          nome: string
          ordem: number | null
          preco: number
          quantidade_total: number
          quantidade_vendida: number | null
        }
        Insert: {
          ativo?: boolean | null
          criado_em?: string | null
          data_fim_venda?: string | null
          data_inicio_venda?: string | null
          descricao?: string | null
          evento_id: string
          id?: string
          nome: string
          ordem?: number | null
          preco: number
          quantidade_total: number
          quantidade_vendida?: number | null
        }
        Update: {
          ativo?: boolean | null
          criado_em?: string | null
          data_fim_venda?: string | null
          data_inicio_venda?: string | null
          descricao?: string | null
          evento_id?: string
          id?: string
          nome?: string
          ordem?: number | null
          preco?: number
          quantidade_total?: number
          quantidade_vendida?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lotes_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      membros_organizadora: {
        Row: {
          ativo: boolean | null
          cargo: string
          convidado_por: string | null
          criado_em: string | null
          id: string
          organizadora_id: string
          usuario_id: string
        }
        Insert: {
          ativo?: boolean | null
          cargo: string
          convidado_por?: string | null
          criado_em?: string | null
          id?: string
          organizadora_id: string
          usuario_id: string
        }
        Update: {
          ativo?: boolean | null
          cargo?: string
          convidado_por?: string | null
          criado_em?: string | null
          id?: string
          organizadora_id?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "membros_organizadora_convidado_por_fkey"
            columns: ["convidado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membros_organizadora_organizadora_id_fkey"
            columns: ["organizadora_id"]
            isOneToOne: false
            referencedRelation: "organizadoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membros_organizadora_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      organizadoras: {
        Row: {
          ativo: boolean | null
          atualizado_em: string | null
          banner_url: string | null
          chave_pix: string | null
          criado_em: string | null
          descricao: string | null
          documento: string
          email_contato: string | null
          id: string
          logo_url: string | null
          margem_plataforma: number | null
          nome: string
          slug: string
          telefone_contato: string | null
          tipo_chave_pix: string | null
          tipo_documento: string
        }
        Insert: {
          ativo?: boolean | null
          atualizado_em?: string | null
          banner_url?: string | null
          chave_pix?: string | null
          criado_em?: string | null
          descricao?: string | null
          documento: string
          email_contato?: string | null
          id?: string
          logo_url?: string | null
          margem_plataforma?: number | null
          nome: string
          slug: string
          telefone_contato?: string | null
          tipo_chave_pix?: string | null
          tipo_documento: string
        }
        Update: {
          ativo?: boolean | null
          atualizado_em?: string | null
          banner_url?: string | null
          chave_pix?: string | null
          criado_em?: string | null
          descricao?: string | null
          documento?: string
          email_contato?: string | null
          id?: string
          logo_url?: string | null
          margem_plataforma?: number | null
          nome?: string
          slug?: string
          telefone_contato?: string | null
          tipo_chave_pix?: string | null
          tipo_documento?: string
        }
        Relationships: []
      }
      pagamentos: {
        Row: {
          atualizado_em: string | null
          cartao_bandeira: string | null
          cartao_ultimos4: string | null
          criado_em: string | null
          gateway_id: string | null
          gateway_response: Json | null
          id: string
          metodo: string
          parcelas: number | null
          pedido_id: string
          pix_copia_cola: string | null
          pix_qr_code: string | null
          pix_txid: string | null
          status: string | null
          valor: number
        }
        Insert: {
          atualizado_em?: string | null
          cartao_bandeira?: string | null
          cartao_ultimos4?: string | null
          criado_em?: string | null
          gateway_id?: string | null
          gateway_response?: Json | null
          id?: string
          metodo: string
          parcelas?: number | null
          pedido_id: string
          pix_copia_cola?: string | null
          pix_qr_code?: string | null
          pix_txid?: string | null
          status?: string | null
          valor: number
        }
        Update: {
          atualizado_em?: string | null
          cartao_bandeira?: string | null
          cartao_ultimos4?: string | null
          criado_em?: string | null
          gateway_id?: string | null
          gateway_response?: Json | null
          id?: string
          metodo?: string
          parcelas?: number | null
          pedido_id?: string
          pix_copia_cola?: string | null
          pix_qr_code?: string | null
          pix_txid?: string | null
          status?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "pagamentos_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      pedidos: {
        Row: {
          atualizado_em: string | null
          criado_em: string | null
          evento_id: string
          expira_em: string | null
          id: string
          metodo_pagamento: string | null
          organizadora_id: string
          parcelas: number | null
          status: string | null
          usuario_id: string
          valor_custo_bancario: number | null
          valor_liquido_promoter: number | null
          valor_taxa_plataforma: number | null
          valor_total: number
        }
        Insert: {
          atualizado_em?: string | null
          criado_em?: string | null
          evento_id: string
          expira_em?: string | null
          id?: string
          metodo_pagamento?: string | null
          organizadora_id: string
          parcelas?: number | null
          status?: string | null
          usuario_id: string
          valor_custo_bancario?: number | null
          valor_liquido_promoter?: number | null
          valor_taxa_plataforma?: number | null
          valor_total: number
        }
        Update: {
          atualizado_em?: string | null
          criado_em?: string | null
          evento_id?: string
          expira_em?: string | null
          id?: string
          metodo_pagamento?: string | null
          organizadora_id?: string
          parcelas?: number | null
          status?: string | null
          usuario_id?: string
          valor_custo_bancario?: number | null
          valor_liquido_promoter?: number | null
          valor_taxa_plataforma?: number | null
          valor_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "pedidos_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_organizadora_id_fkey"
            columns: ["organizadora_id"]
            isOneToOne: false
            referencedRelation: "organizadoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitacoes_saque: {
        Row: {
          chave_pix_destino: string
          criado_em: string | null
          gateway_id: string | null
          gateway_response: Json | null
          id: string
          organizadora_id: string
          processado_em: string | null
          solicitado_por: string
          status: string | null
          tipo_chave_pix: string
          valor: number
        }
        Insert: {
          chave_pix_destino: string
          criado_em?: string | null
          gateway_id?: string | null
          gateway_response?: Json | null
          id?: string
          organizadora_id: string
          processado_em?: string | null
          solicitado_por: string
          status?: string | null
          tipo_chave_pix: string
          valor: number
        }
        Update: {
          chave_pix_destino?: string
          criado_em?: string | null
          gateway_id?: string | null
          gateway_response?: Json | null
          id?: string
          organizadora_id?: string
          processado_em?: string | null
          solicitado_por?: string
          status?: string | null
          tipo_chave_pix?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "solicitacoes_saque_organizadora_id_fkey"
            columns: ["organizadora_id"]
            isOneToOne: false
            referencedRelation: "organizadoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitacoes_saque_solicitado_por_fkey"
            columns: ["solicitado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      transacoes_carteira: {
        Row: {
          carteira_id: string
          criado_em: string | null
          descricao: string | null
          id: string
          pedido_id: string | null
          saldo_apos: number
          tipo: string
          valor: number
        }
        Insert: {
          carteira_id: string
          criado_em?: string | null
          descricao?: string | null
          id?: string
          pedido_id?: string | null
          saldo_apos: number
          tipo: string
          valor: number
        }
        Update: {
          carteira_id?: string
          criado_em?: string | null
          descricao?: string | null
          id?: string
          pedido_id?: string | null
          saldo_apos?: number
          tipo?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "transacoes_carteira_carteira_id_fkey"
            columns: ["carteira_id"]
            isOneToOne: false
            referencedRelation: "carteira"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transacoes_carteira_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      usuarios: {
        Row: {
          atualizado_em: string | null
          avatar_url: string | null
          cpf: string
          criado_em: string | null
          data_nascimento: string
          id: string
          nome_completo: string
          telefone: string | null
        }
        Insert: {
          atualizado_em?: string | null
          avatar_url?: string | null
          cpf: string
          criado_em?: string | null
          data_nascimento: string
          id: string
          nome_completo: string
          telefone?: string | null
        }
        Update: {
          atualizado_em?: string | null
          avatar_url?: string | null
          cpf?: string
          criado_em?: string | null
          data_nascimento?: string
          id?: string
          nome_completo?: string
          telefone?: string | null
        }
        Relationships: []
      }
      validacoes: {
        Row: {
          criado_em: string | null
          evento_id: string
          id: string
          ingresso_id: string
          ip_dispositivo: string | null
          resultado: string
          validado_por: string
        }
        Insert: {
          criado_em?: string | null
          evento_id: string
          id?: string
          ingresso_id: string
          ip_dispositivo?: string | null
          resultado: string
          validado_por: string
        }
        Update: {
          criado_em?: string | null
          evento_id?: string
          id?: string
          ingresso_id?: string
          ip_dispositivo?: string | null
          resultado?: string
          validado_por?: string
        }
        Relationships: [
          {
            foreignKeyName: "validacoes_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "validacoes_ingresso_id_fkey"
            columns: ["ingresso_id"]
            isOneToOne: false
            referencedRelation: "ingressos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "validacoes_validado_por_fkey"
            columns: ["validado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_any_master: { Args: Record<string, never>; Returns: boolean }
      is_member_of: {
        Args: { p_cargo?: string; p_organizadora_id: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never
