export interface Produto {
  id: number
  nome: string
  preco: number
  quantidade: number
}

export function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
