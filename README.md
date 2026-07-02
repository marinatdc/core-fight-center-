# Core Fight Center

Sistema de gestão para academia de lutas: alunos, turmas, modalidades, planos
e financeiro. Front-end em React + Vite + Tailwind (visual baseado no
protótipo Stitch), back-end em Express + Sequelize + PostgreSQL.

## Estrutura

```
apps/
  backend/    API REST (Express + Sequelize + JWT)
  frontend/   SPA React (Vite + Tailwind v4)
```

## Como rodar localmente

### 1. Banco de dados

Suba um Postgres (local ou `docker-compose up`) e confira as credenciais em
`apps/backend/.env`:

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=core_fight_dev
DB_USER=fight_app
DB_PASSWORD=123456
EXPRESS_PORT=3000
JWT_SECRET=core-fight-center-dev-secret
```

Crie o usuário/banco correspondentes, por exemplo via `psql`:

```sql
CREATE USER fight_app WITH PASSWORD '123456' SUPERUSER;
CREATE DATABASE core_fight_dev OWNER fight_app;
```

### 2. Backend

```bash
cd apps/backend
npm install
npm run dev      # sobe o Express na porta 3000, sincroniza as tabelas automaticamente
npm run seed      # popula: usuário admin, modalidades e planos padrão
```

Usuário criado pelo seed:
- **E-mail:** admin@corefight.com
- **Senha:** admin123

### 3. Frontend

```bash
cd apps/frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:3000/api
npm run dev             # http://localhost:5173
```

Faça login com o usuário admin acima. Todas as telas (Dashboard, Agenda,
Alunos, Financeiro) já consomem a API real.

## O que foi implementado nesta etapa

**Backend** (`apps/backend/src`)
- `middleware/auth.js`: middlewares `autenticar` (valida JWT) e `autorizar` (checa role).
- `controller/authController.js`: `POST /api/auth/login`, `POST /api/auth/register`,
  `GET /api/auth/me` — esta última é a rota que comprova a autenticação de ponta a ponta.
- `controller/alunoController.js`, `turmaController.js`, `modalidadeController.js`,
  `planoController.js`, `pagamentoController.js`, `professorController.js`,
  `dashboardController.js`: CRUDs que exercitam as relações já definidas em
  `service/index.js` (Aluno↔Plano, Aluno↔Modalidade N:M, Aluno↔Turma N:M,
  Turma↔Professor, Turma↔Modalidade, Pagamento↔Aluno/Plano).
- Corrigido: duas instâncias distintas do Sequelize (`database.js` e
  `connection.js`) faziam com que `sequelize.sync()` não criasse as tabelas dos
  models. Agora ambos os arquivos apontam para a mesma conexão.
- Corrigido: hook de `Pagamento` que calculava `valorFinal` rodava em
  `beforeSave`, tarde demais (depois da validação `NOT NULL`). Movido para
  `beforeValidate`.

**Frontend** (`apps/frontend/src`)
- `api/`: cliente axios com interceptor de Bearer token (`client.js`) e um
  módulo por domínio (`auth.js`, `alunos.js`, `turmas.js`, `catalogos.js`,
  `financeiro.js`).
- `context/AuthContext.jsx` + `hooks/useAuth.js`: login, logout, restauração de
  sessão via `GET /api/auth/me`, e reação automática a respostas 401.
- `components/ProtectedRoute.jsx`: bloqueia rotas sem login (e opcionalmente
  por role).
- `hooks/useApi.js`: hook genérico de fetch com loading/erro, usado em todas
  as páginas.
- `pages/Login`, `pages/Dashboard`, `pages/Agenda`, `pages/Alunos`
  (lista, formulário, detalhe), `pages/Financeiro`: réplicas fiéis do design
  Stitch (paleta dourado/vermelho sobre fundo escuro, tipografia
  Oswald + Inter + Material Symbols), conectadas à API real.
- `index.css`: os design tokens do Stitch (`--md-sys-color-*`) foram
  traduzidos para variáveis do Tailwind v4 (`@theme`), então classes como
  `bg-surface-container`, `text-primary`, `text-error` funcionam diretamente.

## Testado ponta a ponta

Com Postgres + backend + frontend rodando localmente, foi validado:
1. Login com JWT real, restauração de sessão e logout.
2. Criação de professor, turma, aluno com modalidades e turmas associadas
   (N:M), e pagamento vinculado a aluno/plano.
3. Dashboard agregando dados reais (alunos ativos, pagamentos pendentes,
   turmas do dia).
4. Ação "marcar como pago" atualizando o status em tempo real na tela
   Financeiro.

## Próximos passos sugeridos

- Tela de cadastro de turmas/professores/modalidades (hoje só a API existe).
- Paginação nas listagens quando o volume de alunos crescer.
- Testes automatizados (Jest/Vitest) para os controllers e hooks.
