<script setup lang="ts">
import { RouterView, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

async function sair() {
  await authStore.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="app">
    <header v-if="authStore.logado" class="topo">
      <span>{{ authStore.usuario?.email }}</span>
      <button @click="sair">Sair</button>
    </header>

    <RouterView />
  </div>
</template>

<style scoped>
.app {
  /* ocupa a largura toda (o main.css padrão divide #app em 2 colunas) */
  grid-column: 1 / -1;
}

.topo {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

button {
  padding: 0.4rem 0.8rem;
  cursor: pointer;
}
</style>
