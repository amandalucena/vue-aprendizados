<script setup lang="ts">
import { ref } from 'vue'
import type { Produto } from '@/types/produto'

// O formulário não guarda a lista: ele só emite o novo produto (sem id) para o pai
const emit = defineEmits<{ adicionar: [produto: Omit<Produto, 'id'>] }>()

const nome = ref('')
const preco = ref<number | null>(null)
const quantidade = ref(1)
const erro = ref('')

function enviar() {
  if (!nome.value.trim() || preco.value === null || preco.value <= 0 || quantidade.value < 1) {
    erro.value = 'Preencha nome, preço (> 0) e quantidade (>= 1).'
    return
  }

  emit('adicionar', {
    nome: nome.value.trim(),
    preco: preco.value,
    quantidade: quantidade.value,
  })

  // limpa o formulário
  nome.value = ''
  preco.value = null
  quantidade.value = 1
  erro.value = ''
}
</script>

<template>
  <form @submit.prevent="enviar" class="formulario">
    <input v-model="nome" type="text" placeholder="Nome do produto" />
    <input v-model.number="preco" type="number" min="0" step="0.01" placeholder="Preço" />
    <input v-model.number="quantidade" type="number" min="1" placeholder="Qtd." />
    <button type="submit">Adicionar</button>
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
