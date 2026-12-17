import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth'
import { auth } from '@/firebase'

export const useAuthStore = defineStore('auth', () => {
  const usuario = ref<User | null>(null)
  const logado = computed(() => usuario.value !== null)

  // O Firebase demora um instante para restaurar a sessão salva no navegador.
  // Essa Promise resolve quando ele terminar, para o guard de rota saber
  // se o usuário está logado antes de decidir para onde ir.
  const pronto = new Promise<void>((resolve) => {
    onAuthStateChanged(auth, (user) => {
      usuario.value = user
      resolve()
    })
  })

  async function login(email: string, senha: string) {
    await signInWithEmailAndPassword(auth, email, senha)
  }

  // Abre uma janela (popup) do Google para o usuário escolher a conta
  async function loginComGoogle() {
    await signInWithPopup(auth, new GoogleAuthProvider())
  }

  async function logout() {
    await signOut(auth)
  }

  return { usuario, logado, pronto, login, loginComGoogle, logout }
})
