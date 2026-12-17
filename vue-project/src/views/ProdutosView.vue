<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import ProdutoForm from '@/components/ProdutoForm.vue'
import ProdutoItem from '@/components/ProdutoItem.vue'
import { formatarMoeda, type Produto } from '@/types/produto'

// Dados fixos iniciais
const produtos = ref<Produto[]>([
  { id: 1, nome: 'Teclado', preco: 150, quantidade: 2 },
  { id: 2, nome: 'Mouse', preco: 80, quantidade: 3 },
  { id: 3, nome: 'Monitor', preco: 900, quantidade: 1 },
])

let proximoId = 4

const authStore = useAuthStore()
const router = useRouter()

// Usuário logado não pode abrir /login (o guard redireciona de volta),
// então para voltar ao login é preciso sair da conta primeiro
async function voltarAoLogin() {
  await authStore.logout()
  router.push({ name: 'login' })
}

function adicionarProduto(novo: Omit<Produto, 'id'>) {
  produtos.value.push({ id: proximoId++, ...novo })
}

function removerProduto(id: number) {
  produtos.value = produtos.value.filter((p) => p.id !== id)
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

    <ProdutoForm @adicionar="adicionarProduto" />

    <p v-if="produtos.length === 0">Nenhum produto na lista.</p>

    <table v-else>
      <thead>
        <tr>
          <th>Produto</th>
          <th>Preço</th>
          <th>Qtd.</th>
          <th>Subtotal</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <ProdutoItem
          v-for="produto in produtos"
          :key="produto.id"
          :produto="produto"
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
