/**
 * Formata valor em centavos ou decimal para moeda brasileira
 */
export function formatarMoeda(valor: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valor)
}

/**
 * Formata data para exibição
 */
export function formatarData(data: string, opcoes?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...opcoes,
  }).format(new Date(data))
}

/**
 * Formata data e hora
 */
export function formatarDataHora(data: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(data))
}

/**
 * Formata CPF: 000.000.000-00
 */
export function formatarCPF(cpf: string): string {
  const numeros = cpf.replace(/\D/g, '')
  return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
}

/**
 * Valida CPF
 */
export function validarCPF(cpf: string): boolean {
  const numeros = cpf.replace(/\D/g, '')
  if (numeros.length !== 11) return false
  if (/^(\d)\1{10}$/.test(numeros)) return false

  let soma = 0
  for (let i = 0; i < 9; i++) soma += parseInt(numeros.charAt(i)) * (10 - i)
  let resto = 11 - (soma % 11)
  if (resto === 10 || resto === 11) resto = 0
  if (resto !== parseInt(numeros.charAt(9))) return false

  soma = 0
  for (let i = 0; i < 10; i++) soma += parseInt(numeros.charAt(i)) * (11 - i)
  resto = 11 - (soma % 11)
  if (resto === 10 || resto === 11) resto = 0
  if (resto !== parseInt(numeros.charAt(10))) return false

  return true
}

/**
 * Formata CNPJ: 00.000.000/0000-00
 */
export function formatarCNPJ(cnpj: string): string {
  const numeros = cnpj.replace(/\D/g, '')
  return numeros.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
}

/**
 * Formata telefone: (00) 00000-0000
 */
export function formatarTelefone(tel: string): string {
  const numeros = tel.replace(/\D/g, '')
  if (numeros.length === 11) {
    return numeros.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
  }
  return numeros.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3')
}

/**
 * Gera slug a partir de um texto
 */
export function gerarSlug(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/[^\w\s-]/g, '')        // Remove caracteres especiais
    .replace(/\s+/g, '-')            // Espaços vira hífens
    .replace(/-+/g, '-')             // Remove hífens duplicados
    .trim()
}

/**
 * Retorna quantos ingressos restam no lote, formatado
 */
export function ingressosRestantes(total: number, vendidos: number): string {
  const restantes = total - vendidos
  if (restantes <= 0) return 'Esgotado'
  if (restantes <= 10) return `Últimas ${restantes} unidades!`
  return `${restantes} disponíveis`
}

/**
 * Retorna classe CSS baseada no status
 */
export function classePorStatus(status: string): string {
  const mapa: Record<string, string> = {
    publicado: 'status-sucesso',
    pago: 'status-sucesso',
    ativo: 'status-sucesso',
    sucesso: 'status-sucesso',
    pendente: 'status-aviso',
    processando: 'status-aviso',
    rascunho: 'status-neutro',
    cancelado: 'status-erro',
    recusado: 'status-erro',
    falha: 'status-erro',
    expirado: 'status-neutro',
    encerrado: 'status-neutro',
    utilizado: 'status-neutro',
    transferido: 'status-info',
    concluido: 'status-sucesso',
    reembolsado: 'status-info',
  }
  return mapa[status] || 'status-neutro'
}
