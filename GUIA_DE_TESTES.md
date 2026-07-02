# Core Fight Center — Guia de Execução e Testes

Este documento explica como subir o projeto inteiro localmente e como validar
que a autenticação e as relações entre tabelas estão funcionando de ponta a
ponta (banco → backend → frontend).

## 1. Visão geral do que foi implementado nesta etapa

- **Frontend** (`apps/frontend`): React 19 + Vite + Tailwind v4, recriando as
  5 telas do protótipo Stitch (Login, Dashboard, Agenda, Alunos, Financeiro)
  com a mesma identidade visual (dark, dourado/vermelho, Oswald + Inter,
  Material Symbols), porém com componentes reais conectados à API:
  - `src/api/` — cliente axios com `Authorization: Bearer <token>` automático
    e tratamento de 401.
  - `src/context/AuthContext.jsx` + `src/hooks/useAuth.js` — login, logout,
    restauração de sessão via `GET /api/auth/me`.
  - `src/components/ProtectedRoute.jsx` — bloqueia rotas sem login (e
    opcionalmente por `role`).
  - `src/hooks/useApi.js` — hook genérico de fetch com loading/erro/retry,
    usado em todas as páginas.
  - Páginas: `pages/Login`, `pages/Dashboard`, `pages/Agenda`,
    `pages/Alunos` (lista, formulário, detalhe) e `pages/Financeiro`.

- **Backend** (`apps/backend`): as rotas reais foram criadas (antes só
  existia `GET /api/status`). Cada controller já exercita as relações
  definidas em `src/service/index.js` (Sequelize):
  - `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`
  - `GET/POST/PUT/DELETE /api/alunos` (com `plano`, `modalidades`, `turmas`)
  - `GET/POST/PUT/DELETE /api/turmas` (com `modalidade`, `professor`, `alunos`)
  - `GET/POST/PUT/DELETE /api/modalidades`
  - `GET/POST/PUT/DELETE /api/planos`
  - `GET/POST/PUT /api/pagamentos`, `GET /api/pagamentos/resumo`,
    `PATCH /api/pagamentos/:id/confirmar`
  - `GET/POST/PUT /api/professores`
  - `GET /api/dashboard/resumo`, `GET /api/dashboard/proximas-aulas`

  Também corrigi dois problemas que impediriam tudo isso de funcionar:
  1. `seed.js` importava de `src/model/index.js`, mas essa pasta estava
     vazia (os models reais estavam só em `src/service/index.js`). Criei
     `src/model/index.js` reexportando o que já existia em `service/`.
  2. Existiam **duas instâncias diferentes do Sequelize** (`database.js` e
     `connection.js`) — uma usada pelo `index.js` (que chama `sequelize.sync()`)
     e outra usada pelos models. Como eram instâncias diferentes, o
     `sync()` nunca criaria as tabelas dos models. Agora existe uma única
     instância em `connection.js`, e `database.js` apenas a reexporta.

## 2. Como rodar tudo localmente

### 2.1 Banco de dados
```bash
docker-compose up -d
```
Sobe um Postgres em `localhost:5432` com as credenciais já presentes em
`apps/backend/.env`.

### 2.2 Backend
```bash
cd apps/backend
npm install
npm run seed   # cria o usuário admin, modalidades e planos padrão
npm run dev    # inicia em http://localhost:3000
```
O `seed` cria o usuário:
- **e-mail:** `admin@corefight.com`
- **senha:** `admin123`
- **role:** `admin`

### 2.3 Frontend
```bash
cd apps/frontend
npm install
npm run dev    # inicia em http://localhost:5173
```
Se a API estiver em outro host/porta, crie um `.env` (veja `.env.example`)
com `VITE_API_URL=http://seu-host:porta/api`.

## 3. Como testar a autenticação

1. Acesse `http://localhost:5173` → redireciona para `/login`.
2. Faça login com `admin@corefight.com` / `admin123`.
3. O frontend chama `POST /api/auth/login`, recebe um JWT, salva em
   `localStorage` e passa a anexá-lo em toda chamada seguinte.
4. Atualize a página (F5): o `AuthContext` chama `GET /api/auth/me` para
   validar o token salvo e mantém a sessão — é o teste mais direto de que a
   autenticação está realmente persistindo.
5. Apague o token no DevTools (`localStorage.removeItem('cfc_token')`) e
   recarregue: deve voltar para `/login`.
6. Tentar acessar `/financeiro` ou `/alunos/novo` logado como uma role sem
   permissão (crie um usuário com `role: "professor"` via
   `POST /api/auth/register`) deve redirecionar para `/dashboard`
   (`ProtectedRoute` com a prop `roles`).

## 4. Como testar as relações entre tabelas

A forma mais rápida é pela própria UI, já que cada tela força um `include`
diferente no Sequelize:

- **Alunos → Nova Matrícula**: escolha um Plano e marque Modalidades. Isso
  testa `Aluno.belongsTo(Plano)` e `Aluno.belongsToMany(Modalidade)`.
- **Perfil do Aluno**: mostra plano, modalidades, turmas e histórico de
  pagamentos do mesmo aluno — exercita todas as relações de `Aluno` de uma
  vez (`plano`, `modalidades`, `turmas`, `pagamentos`).
- **Agenda**: lista turmas com `modalidade` e `professor` inclusos, e conta
  alunos matriculados por turma (`Turma.belongsToMany(Aluno)`).
- **Financeiro**: lista pagamentos com `aluno` e `plano` inclusos, e
  `PATCH /api/pagamentos/:id/confirmar` atualiza o status testando o hook
  `beforeSave` do model `Pagamento` (cálculo de `valorFinal`).
- **Dashboard**: `GET /api/dashboard/proximas-aulas` cruza `Turma` com
  `Modalidade` e `Professor`; o painel de vencimentos cruza `Pagamento`
  com `Aluno`.

Se preferir testar via terminal, com o token retornado no login:
```bash
TOKEN="cole_o_token_aqui"
curl http://localhost:3000/api/alunos -H "Authorization: Bearer $TOKEN"
```

## 5. O que ainda falta (próximos passos sugeridos)

- Endpoints de presença (`Presenca`) e de aulas avulsas (`Aula`) ainda não
  têm controller — os models e relações já existem em `service/index.js`,
  faltam as rotas.
- Validações mais robustas no backend (ex: checar `vagas` da turma antes de
  matricular, formatos de CPF/CEP).
- Tela de cadastro de Modalidades/Planos/Professores no frontend (hoje só
  são consumidos via `select`, sem CRUD próprio).
- Trocar o `JWT_SECRET` de dev por um valor seguro antes de qualquer deploy.
