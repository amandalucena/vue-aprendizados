<script setup lang="ts">
import { ref, watch } from 'vue'
import type { DadosProduto, Produto } from '@/types/produto'

// Se receber um produto, o formulário entra em modo de edição
const props = defineProps<{ produto?: Produto | null }>()

// O formulário não fala com o Firestore: ele só avisa o pai com os dados preenchidos
const emit = defineEmits<{
  salvar: [dados: DadosProduto]
  cancelar: []
}>()

const nome = ref('')
const preco = ref<number | null>(null)
const quantidade = ref(1)
const erro = ref('')

function limpar() {
  nome.value = ''
  preco.value = null
  quantidade.value = 1
  erro.value = ''
}

// Quando o pai escolhe um produto para editar, preenche os campos com ele
watch(
  () => props.produto,
  (produto) => {
    if (produto) {
      nome.value = produto.nome
      preco.value = produto.preco
      quantidade.value = produto.quantidade
      erro.value = ''
    } else {
      limpar()
    }
  },
  { immediate: true },
)

function enviar() {
  if (!nome.value.trim() || preco.value === null || preco.value <= 0 || quantidade.value < 1) {
    erro.value = 'Preencha nome, preço (> 0) e quantidade (>= 1).'
    return
  }

  emit('salvar', {
    nome: nome.value.trim(),
    preco: preco.value,
    quantidade: quantidade.value,
  })

  limpar()
}

function cancelar() {
  limpar()
  emit('cancelar')
}
</script>

<template>
  <form @submit.prevent="enviar" class="formulario">
    <input v-model="nome" type="text" placeholder="Nome do produto" />
    <input v-model.number="preco" type="number" min="0" step="0.01" placeholder="Preço" />
    <input v-model.number="quantidade" type="number" min="1" placeholder="Qtd." />
    <button type="submit">{{ produto ? 'Salvar alterações' : 'Adicionar' }}</button>
    <button v-if="produto" type="button" @click="cancelar">Cancelar</button>
  </form>
  <p v-if="erro" class="erro">{{ erro }}</p>
</template>

<style scoped>
.formulario {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.formulario input {
  padding: 0.4rem 0.6rem;
  flex: 1 1 100px;
}

button {
  padding: 0.4rem 0.8rem;
  cursor: pointer;
}

.erro {
  color: #d33;
}
</style>
