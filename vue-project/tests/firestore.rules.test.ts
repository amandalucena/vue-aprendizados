// Testes das regras do Firestore (firestore.rules), rodando no emulador local.
// Rode com: npm run test:rules
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { deleteDoc, doc, getDoc, getDocs, collection, setDoc, updateDoc } from 'firebase/firestore'

let ambiente: RulesTestEnvironment

const produtoValido = { nome: 'Teclado', preco: 150, quantidade: 2 }

beforeAll(async () => {
  ambiente = await initializeTestEnvironment({
    projectId: 'demo-vue-aprendizados', // projeto "demo-": nunca toca o Firebase de verdade
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  })
})

beforeEach(async () => {
  await ambiente.clearFirestore()
  // cria um produto da Ana ignorando as regras, para os testes usarem
  await ambiente.withSecurityRulesDisabled(async (contexto) => {
    await setDoc(doc(contexto.firestore(), 'usuarios/ana/produtos/p1'), produtoValido)
  })
})

afterAll(async () => {
  await ambiente.cleanup()
})

// Atalhos: o Firestore visto por cada tipo de usuário
const comoAna = () => ambiente.authenticatedContext('ana').firestore()
const comoBeto = () => ambiente.authenticatedContext('beto').firestore()
const semLogin = () => ambiente.unauthenticatedContext().firestore()

describe('dono dos produtos', () => {
  it('lê a própria lista', async () => {
    await assertSucceeds(getDocs(collection(comoAna(), 'usuarios/ana/produtos')))
  })

  it('cria um produto válido', async () => {
    await assertSucceeds(setDoc(doc(comoAna(), 'usuarios/ana/produtos/p2'), produtoValido))
  })

  it('edita o próprio produto', async () => {
    await assertSucceeds(updateDoc(doc(comoAna(), 'usuarios/ana/produtos/p1'), { preco: 200 }))
  })

  it('remove o próprio produto', async () => {
    await assertSucceeds(deleteDoc(doc(comoAna(), 'usuarios/ana/produtos/p1')))
  })
})

describe('outro usuário', () => {
  it('não lê a lista de outra pessoa', async () => {
    await assertFails(getDocs(collection(comoBeto(), 'usuarios/ana/produtos')))
    await assertFails(getDoc(doc(comoBeto(), 'usuarios/ana/produtos/p1')))
  })

  it('não cria produto na lista de outra pessoa', async () => {
    await assertFails(setDoc(doc(comoBeto(), 'usuarios/ana/produtos/p2'), produtoValido))
  })

  it('não edita nem remove produto de outra pessoa', async () => {
    await assertFails(updateDoc(doc(comoBeto(), 'usuarios/ana/produtos/p1'), { preco: 1 }))
    await assertFails(deleteDoc(doc(comoBeto(), 'usuarios/ana/produtos/p1')))
  })
})

describe('sem login', () => {
  it('não lê nem escreve nada', async () => {
    await assertFails(getDoc(doc(semLogin(), 'usuarios/ana/produtos/p1')))
    await assertFails(setDoc(doc(semLogin(), 'usuarios/ana/produtos/p2'), produtoValido))
  })
})

describe('validação dos campos', () => {
  const novo = () => doc(comoAna(), 'usuarios/ana/produtos/p2')

  it('recusa nome vazio', async () => {
    await assertFails(setDoc(novo(), { ...produtoValido, nome: '' }))
  })

  it('recusa preço zero ou negativo', async () => {
    await assertFails(setDoc(novo(), { ...produtoValido, preco: 0 }))
    await assertFails(setDoc(novo(), { ...produtoValido, preco: -5 }))
  })

  it('recusa quantidade quebrada ou menor que 1', async () => {
    await assertFails(setDoc(novo(), { ...produtoValido, quantidade: 1.5 }))
    await assertFails(setDoc(novo(), { ...produtoValido, quantidade: 0 }))
  })

  it('recusa edição que deixa o produto inválido', async () => {
    await assertFails(updateDoc(doc(comoAna(), 'usuarios/ana/produtos/p1'), { preco: 0 }))
  })
})

describe('outros caminhos', () => {
  it('bloqueia qualquer coleção fora de usuarios/{uid}/produtos', async () => {
    await assertFails(setDoc(doc(comoAna(), 'qualquer/coisa'), { a: 1 }))
    await assertFails(setDoc(doc(comoAna(), 'usuarios/ana'), { a: 1 }))
  })
})
