<script setup lang="ts">
import { formatarMoeda, type Produto } from '@/types/produto'

// Recebe um produto do componente pai via prop...
defineProps<{ produto: Produto }>()

// ...e avisa o pai quando o usuário quer removê-lo
const emit = defineEmits<{ remover: [id: number] }>()
</script>

<template>
  <tr>
    <td>{{ produto.nome }}</td>
    <td>{{ formatarMoeda(produto.preco) }}</td>
    <td>{{ produto.quantidade }}</td>
    <td>{{ formatarMoeda(produto.preco * produto.quantidade) }}</td>
    <td>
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

.remover {
  padding: 0.4rem 0.8rem;
  cursor: pointer;
  color: #d33;
}
</style>
