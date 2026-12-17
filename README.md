# Aprendizados de Vue.js

Repositório com meus estudos de Vue 3.

## vue-project

Lista de produtos feita com Vue 3 + TypeScript + Vite, usando:

- Componentes (`ProdutoItem`, `ProdutoForm`) com props e eventos
- Vue Router com as rotas `/login` e `/produtos`
- Pinia para guardar o usuário logado
- Firebase Authentication (e-mail/senha e Google)
- Rota `/produtos` protegida: só usuários logados acessam

### Como rodar

```sh
cd vue-project
npm install
cp .env.example .env.local   # preencha com a configuração do seu projeto Firebase
npm run dev
```
