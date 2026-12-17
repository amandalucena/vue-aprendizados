import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import LoginView from '../views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/produtos',
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/produtos',
      name: 'produtos',
      component: () => import('../views/ProdutosView.vue'),
      meta: { requerLogin: true },
    },
  ],
})

// Guard global: roda antes de cada troca de rota
router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  await authStore.pronto // espera o Firebase restaurar a sessão

  if (to.meta.requerLogin && !authStore.logado) {
    // não logado tentando acessar rota protegida -> manda para o login
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.name === 'login' && authStore.logado) {
    // já logado não precisa ver a tela de login
    return { name: 'produtos' }
  }
})

export default router
