// Categorias de eventos disponíveis
export const CATEGORIAS_EVENTO = [
  { value: 'festa', label: 'Festa', emoji: '🎉' },
  { value: 'show', label: 'Show', emoji: '🎵' },
  { value: 'teatro', label: 'Teatro', emoji: '🎭' },
  { value: 'esporte', label: 'Esporte', emoji: '⚽' },
  { value: 'workshop', label: 'Workshop', emoji: '📚' },
  { value: 'gastronomia', label: 'Gastronomia', emoji: '🍽️' },
  { value: 'tecnologia', label: 'Tecnologia', emoji: '💻' },
  { value: 'religioso', label: 'Religioso', emoji: '⛪' },
  { value: 'infantil', label: 'Infantil', emoji: '🧸' },
  { value: 'outro', label: 'Outro', emoji: '📌' },
] as const

// Estados brasileiros
export const ESTADOS_BR = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const

// Status de pedidos
export const STATUS_PEDIDO = {
  pendente: { label: 'Pendente', cor: 'var(--cor-aviso)' },
  pago: { label: 'Pago', cor: 'var(--cor-sucesso)' },
  cancelado: { label: 'Cancelado', cor: 'var(--cor-erro)' },
  expirado: { label: 'Expirado', cor: 'var(--cor-texto-terciario)' },
  reembolsado: { label: 'Reembolsado', cor: 'var(--cor-info)' },
} as const

// Status de ingressos
export const STATUS_INGRESSO = {
  ativo: { label: 'Ativo', cor: 'var(--cor-sucesso)' },
  utilizado: { label: 'Utilizado', cor: 'var(--cor-texto-terciario)' },
  cancelado: { label: 'Cancelado', cor: 'var(--cor-erro)' },
  transferido: { label: 'Transferido', cor: 'var(--cor-info)' },
} as const

// Configuração do nome da plataforma
export const PLATAFORMA = {
  nome: 'Ingressou',
  descricao: 'Sua plataforma de ingressos',
  url: 'https://ingressou.com.br',
} as const
