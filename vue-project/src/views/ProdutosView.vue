<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { Unsubscribe } from 'firebase/firestore'
import { useAuthStore } from '@/stores/auth'
import ProdutoForm from '@/components/ProdutoForm.vue'
import ProdutoItem from '@/components/ProdutoItem.vue'
import { formatarMoeda, type DadosProduto, type Produto } from '@/types/produto'
import {
  atualizarProduto,
  criarProduto,
  excluirProduto,
  ouvirProdutos,
} from '@/services/produtos'

const authStore = useAuthStore()
const router = useRouter()

const produtos = ref<Produto[]>([])
const carregando = ref(true)
const erro = ref('')
const produtoEditando = ref<Produto | null>(null)

// A rota /produtos é protegida, então aqui sempre há usuário logado
const uid = computed(() => authStore.usuario?.uid ?? '')

// READ em tempo real: começa a escutar quando a página abre...
let pararDeOuvir: Unsubscribe | null = null

function pararListener() {
  pararDeOuvir?.()
  pararDeOuvir = null
}

onMounted(() => {
  pararDeOuvir = ouvirProdutos(
    uid.value,
    (lista) => {
      produtos.value = lista
      carregando.value = false
    },
    (e) => {
      // ao sair da conta o Firestore recusa a leitura; isso não é um erro de verdade
      if (!authStore.logado) return
      console.error(e)
      erro.value = 'Não foi possível carregar os produtos.'
      carregando.value = false
    },
  )
})

// ...e para quando a página fecha ou quando o usuário sai da conta
onUnmounted(pararListener)
watch(
  () => authStore.logado,
  (logado) => {
    if (!logado) pararListener()
  },
)

// CREATE e UPDATE: o mesmo formulário serve para os dois
async function salvarProduto(dados: DadosProduto) {
  erro.value = ''
  const editando = produtoEditando.value
  produtoEditando.value = null
  try {
    if (editando) {
      await atualizarProduto(uid.value, editando.id, dados)
    } else {
      await criarProduto(uid.value, dados)
    }
    // não precisa atualizar a lista à mão: o onSnapshot já recebe a mudança
  } catch (e) {
    console.error(e)
    erro.value = 'Não foi possível salvar o produto.'
  }
}

function editarProduto(produto: Produto) {
  produtoEditando.value = produto
}

// DELETE
async function removerProduto(id: string) {
  if (!confirm('Remover este produto?')) return
  erro.value = ''
  if (produtoEditando.value?.id === id) produtoEditando.value = null
  try {
    await excluirProduto(uid.value, id)
  } catch (e) {
    console.error(e)
    erro.value = 'Não foi possível remover o produto.'
  }
}

// Usuário logado não pode abrir /login (o guard redireciona de volta),
// então para voltar ao login é preciso sair da conta primeiro
async function voltarAoLogin() {
  pararListener()
  await authStore.logout()
  router.push({ name: 'login' })
}

// Computeds: recalculados automaticamente quando a lista muda
const totalItens = computed(() => produtos.value.reduce((soma, p) => soma + p.quantidade, 0))

const valorTotal = computed(() =>
  produtos.value.reduce((soma, p) => soma + p.preco * p.quantidade, 0),
)
</script>

<template>
  <main class="produtos">
    <h1>Lista de produtos</h1>

    <ProdutoForm
      :produto="produtoEditando"
      @salvar="salvarProduto"
      @cancelar="produtoEditando = null"
    />

    <p v-if="erro" class="erro">{{ erro }}</p>

    <p v-if="carregando">Carregando...</p>
    <p v-else-if="produtos.length === 0">Nenhum produto na lista.</p>

    <table v-else>
      <thead>
        <tr>
          <th>Produto</th>
          <th>Preço</th>
          <th>Qtd.</th>
          <th>Subtotal</th>
          <th>Criado em</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <ProdutoItem
          v-for="produto in produtos"
          :key="produto.id"
          :produto="produto"
          :editando="produtoEditando?.id === produto.id"
          @editar="editarProduto"
          @remover="removerProduto"
        />
      </tbody>
    </table>

    <div class="resumo">
      <p>Total de itens: <strong>{{ totalItens }}</strong></p>
      <p>Valor total: <strong>{{ formatarMoeda(valorTotal) }}</strong></p>
    </div>

    <button class="voltar" @click="voltarAoLogin">← Voltar ao login</button>
  </main>
</template>

<style scoped>
.produtos {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th {
  text-align: left;
  padding: 0.4rem;
  border-bottom: 1px solid var(--color-border);
}

.erro {
  color: #d33;
}

.resumo {
  display: flex;
  gap: 2rem;
}

.voltar {
  align-self: flex-start;
  padding: 0.4rem 0.8rem;
  cursor: pointer;
}
</style>
