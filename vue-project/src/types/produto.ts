export interface Produto {
  id: string // id do documento no Firestore
  nome: string
  preco: number
  quantidade: number
  criadoEm: Date | null // data do servidor; null logo após criar, até o Firestore confirmar
}

// Dados que o usuário preenche no formulário (id e data quem gera é o servidor)
export type DadosProduto = Pick<Produto, 'nome' | 'preco' | 'quantidade'>

export function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
