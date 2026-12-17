export interface Produto {
  id: string // id do documento no Firestore
  nome: string
  preco: number
  quantidade: number
}

// Dados que o usuário preenche no formulário (o id quem gera é o Firestore)
export type DadosProduto = Omit<Produto, 'id'>

export function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
