// CRUD de produtos no Firestore, usando o SDK modular (funções importadas uma a uma).
// Cada usuário tem a sua própria lista em: usuarios/{uid}/produtos/{id}
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  type Timestamp,
  type FirestoreError,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '@/firebase'
import type { DadosProduto, Produto } from '@/types/produto'

function colecaoDoUsuario(uid: string) {
  return collection(db, 'usuarios', uid, 'produtos')
}

// READ: escuta a lista em tempo real. Toda vez que algo muda no banco
// (inclusive em outra aba), o callback é chamado com a lista atualizada.
// Retorna uma função que para de escutar.
export function ouvirProdutos(
  uid: string,
  aoMudar: (produtos: Produto[]) => void,
  aoFalhar: (erro: FirestoreError) => void,
): Unsubscribe {
  return onSnapshot(
    colecaoDoUsuario(uid),
    (snapshot) => {
      const produtos: Produto[] = snapshot.docs.map((documento) => {
        const dados = documento.data()
        const criadoEm = dados.criadoEm as Timestamp | undefined
        return {
          id: documento.id,
          nome: dados.nome,
          preco: dados.preco,
          quantidade: dados.quantidade,
          criadoEm: criadoEm ? criadoEm.toDate() : null,
        }
      })
      // Ordena por data de criação. Produtos ainda sem data (acabaram de ser
      // criados e o servidor ainda não respondeu) ficam no fim da lista.
      produtos.sort(
        (a, b) =>
          (a.criadoEm?.getTime() ?? Infinity) - (b.criadoEm?.getTime() ?? Infinity),
      )
      aoMudar(produtos)
    },
    aoFalhar,
  )
}

// CREATE: o Firestore gera o id do documento.
// serverTimestamp() pede para o servidor do Firestore preencher a data (não usa o relógio do PC).
// Se a data faltar, a Cloud Function registrarCriacaoProduto preenche (veja functions/index.js).
export async function criarProduto(uid: string, dados: DadosProduto) {
  await addDoc(colecaoDoUsuario(uid), { ...dados, criadoEm: serverTimestamp() })
}

// UPDATE: altera só os campos enviados
export async function atualizarProduto(uid: string, id: string, dados: DadosProduto) {
  await updateDoc(doc(colecaoDoUsuario(uid), id), { ...dados })
}

// DELETE
export async function excluirProduto(uid: string, id: string) {
  await deleteDoc(doc(colecaoDoUsuario(uid), id))
}
