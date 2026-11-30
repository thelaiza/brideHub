# BrideHub

Sistema web full-stack para planejamento e organização de casamentos, centralizando o controle de convidados, mesas, tarefas, despesas, categorias e fornecedores em uma única plataforma.

**Autora:** Laíza Carolina da Silva — Engenharia de Software, Católica SC

---

## Documentação

- [RFC / Especificação do Projeto](#) — visão do produto, problema, escopo e objetivos
- [Wiki do Projeto](#) — requisitos funcionais, casos de uso, arquitetura e instruções de operação

## Stack

- **Backend**: Node.js + Express + TypeScript + Prisma ORM
- **Frontend**: React + Vite + Tailwind CSS + TypeScript
- **Banco de dados**: PostgreSQL
- **Observabilidade**: Prometheus + Grafana + AWS CloudWatch Logs (`awslogs`)
- **Infra**: Docker Compose (API, frontend/Nginx, PostgreSQL, Prometheus, Grafana) + GitHub Actions (CI/CD) + AWS EC2 / CloudFront

## Rodando com Docker Compose (recomendado)

Pré-requisitos: [Docker](https://docs.docker.com/get-docker/) e Docker Compose.

1. Clone o repositório e entre na pasta:

   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd bridehub
   ```

2. Copie o arquivo de variáveis de ambiente e ajuste os valores (como `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `JWT_SECRET`, `CORS_ORIGINS`, `RESEND_API_KEY`, `RESEND_FROM`, `VITE_GOOGLE_CLIENT_ID`, `VITE_API_URL` e `GRAFANA_PASSWORD`):

   ```bash
   cp .env.example .env
   ```

3. Suba os containers:

   ```bash
   docker compose up -d --build
   ```

   Para incluir a pilha de observabilidade (Prometheus e Grafana):

   ```bash
   docker compose --profile observability up -d --build
   ```

4. Acesse:

   - Frontend: http://localhost (porta configurável via `WEB_PORT` no `.env`)
   - API: http://localhost:3333
   - Healthcheck: http://localhost:3333/api/status
   - Grafana (com perfil `observability`): http://localhost:3000

5. (Opcional) Aplique as migrations do banco manualmente, caso necessário:

   ```bash
   docker compose exec api npx prisma migrate deploy
   ```

## Rodando localmente sem Docker (desenvolvimento)

Pré-requisitos: Node.js e um PostgreSQL acessível. O serviço `db` do `docker-compose.yml` fica isolado na rede interna do Docker, então, para rodar backend/frontend direto na máquina, você pode subir um Postgres local ou em um container avulso:

```bash
docker run -d --name bridehub-db \
  -e POSTGRES_USER=bridehub \
  -e POSTGRES_PASSWORD=bridehub \
  -e POSTGRES_DB=bridehub \
  -p 5432:5432 postgres:16-alpine
```

1. Copie e ajuste o `.env` — `DATABASE_URL` deve apontar para o PostgreSQL utilizado.

2. Backend:

   ```bash
   cd backend
   npm install
   npx prisma generate
   npx prisma migrate deploy
   npm run dev               # http://localhost:3333
   ```

3. Frontend (em outro terminal):

   ```bash
   cd frontend
   npm install
   npm run dev               # servidor de desenvolvimento Vite, com proxy de /api para o backend
   ```

## Testes

```bash
# Backend — testes + cobertura (meta: 75% linhas)
cd backend && npm run test:coverage

# Frontend — testes + cobertura (meta: 25% linhas)
cd frontend && npm run test:coverage
```

## Deploy

O pipeline de CI/CD é automatizado via GitHub Actions (`.github/workflows/ci.yml`) e atualiza o ambiente em produção na AWS EC2 (`sa-east-1`) com Docker Compose, Nginx como proxy reverso (com cabeçalhos de segurança HTTP), distribuição via CloudFront (`https://d3a3woaasytnmd.cloudfront.net`), métricas via Prometheus/Grafana (acessadas via túnel AWS SSM Port Forwarding) e logs persistidos no AWS CloudWatch Logs (`/bridehub/api`, retenção de 30 dias).

Detalhes de infraestrutura, variáveis de ambiente e operação estão na [documentação de deploy](#).
