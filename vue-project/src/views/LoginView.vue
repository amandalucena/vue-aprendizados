<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()

const email = ref('')
const senha = ref('')
const erro = ref('')
const carregando = ref(false)

async function entrar() {
  erro.value = ''
  carregando.value = true
  try {
    await authStore.login(email.value, senha.value)
    irParaDestino()
  } catch {
    erro.value = 'E-mail ou senha inválidos.'
  } finally {
    carregando.value = false
  }
}

async function entrarComGoogle() {
  erro.value = ''
  carregando.value = true
  try {
    await authStore.loginComGoogle()
    irParaDestino()
  } catch (e) {
    const codigo = (e as { code?: string }).code
    // fechar o popup não é erro, então não mostra mensagem
    if (codigo !== 'auth/popup-closed-by-user' && codigo !== 'auth/cancelled-popup-request') {
      erro.value = 'Não foi possível entrar com o Google.'
      console.error(e)
    }
  } finally {
    carregando.value = false
  }
}

// volta para a página que o usuário tentou abrir, ou vai para /produtos
function irParaDestino() {
  const destino = typeof route.query.redirect === 'string' ? route.query.redirect : '/produtos'
  router.push(destino)
}
</script>

<template>
  <main class="login">
    <h1>Entrar</h1>
    <form @submit.prevent="entrar">
      <input v-model="email" type="email" placeholder="E-mail" autocomplete="email" required />
      <input
        v-model="senha"
        type="password"
        placeholder="Senha"
        autocomplete="current-password"
        required
      />
      <button type="submit" :disabled="carregando">
        {{ carregando ? 'Entrando...' : 'Entrar' }}
      </button>
    </form>

    <p class="ou">ou</p>

    <button type="button" class="google" :disabled="carregando" @click="entrarComGoogle">
      Entrar com Google
    </button>

    <p v-if="erro" class="erro">{{ erro }}</p>
  </main>
</template>

<style scoped>
.login {
  max-width: 320px;
  margin: 2rem auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

form {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

input,
button {
  padding: 0.5rem 0.6rem;
}

button {
  cursor: pointer;
}

.ou {
  text-align: center;
  opacity: 0.7;
}

.erro {
  color: #d33;
}
</style>
