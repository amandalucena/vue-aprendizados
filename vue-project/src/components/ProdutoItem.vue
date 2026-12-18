<script setup lang="ts">
import { formatarMoeda, type Produto } from '@/types/produto'

// Recebe um produto do componente pai via prop...
defineProps<{ produto: Produto; editando?: boolean }>()

// ...e avisa o pai quando o usuário quer editar ou remover
const emit = defineEmits<{
  editar: [produto: Produto]
  remover: [id: string]
}>()
</script>

<template>
  <tr :class="{ editando }">
    <td>{{ produto.nome }}</td>
    <td>{{ formatarMoeda(produto.preco) }}</td>
    <td>{{ produto.quantidade }}</td>
    <td>{{ formatarMoeda(produto.preco * produto.quantidade) }}</td>
    <td class="data">
      {{ produto.criadoEm ? produto.criadoEm.toLocaleString('pt-BR') : '—' }}
    </td>
    <td class="acoes">
      <button @click="emit('editar', produto)">Editar</button>
      <button class="remover" @click="emit('remover', produto.id)">Remover</button>
    </td>
  </tr>
</template>

<style scoped>
td {
  text-align: left;
  padding: 0.4rem;
  border-bottom: 1px solid var(--color-border);
}

.data {
  font-size: 0.85em;
  opacity: 0.8;
}

.editando td {
  background: var(--color-background-mute);
}

.acoes {
  display: flex;
  gap: 0.4rem;
}

button {
  padding: 0.4rem 0.8rem;
  cursor: pointer;
}

.remover {
  color: #d33;
}
</style>
