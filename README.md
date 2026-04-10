# Tribe Backend Template — Node.js (Express)

Reusable Node.js backend template for ImplementSprint tribes.
This version mirrors the baseline capabilities of the NestJS backend template while using Express + TypeScript.

## What This Template Provides

- Production-ready Express bootstrap with Helmet, CORS, body size limits, and graceful shutdown.
- Supabase integration with service-role initialization and health ping.
- API Center SDK service for internal API gateway calls.
- Correlation ID middleware (`X-Correlation-ID`) for traceability.
- Global error middleware with structured error envelope.
- TypeScript strict mode.
- GitHub Actions caller workflow wired to central backend orchestrator.
- Docker multi-stage image running as non-root user.

## Stack

- Runtime: Node.js 22 LTS
- Framework: Express 5
- Language: TypeScript 5
- Database client: Supabase (`@supabase/supabase-js`)
- HTTP client: Axios
- Testing: Jest + Supertest
- Linting: ESLint + TypeScript ESLint + Prettier
- CI/CD: GitHub Actions + ImplementSprint central-workflow

## Quick Start

```bash
cp .env.example .env
npm install
npm run start:dev
```

Quality checks:

```bash
npm run lint
npm run typecheck
npm run build
npm run test:cov
npm run test:e2e
```

## API Endpoints

- `GET /api/v1` returns service metadata.
- `GET /api/v1/health` returns:
  - `200` with `ok` when all dependencies pass
  - `200` with `degraded` when one dependency fails
  - `503` with `error` when all dependencies fail

## Required GitHub Repository Setup

Configure one of the following repository variables:

- `BACKEND_SINGLE_SYSTEMS_JSON`
- `BACKEND_MULTI_SYSTEMS_JSON`

Example for this template:

```json
{
  "name": "my-node-api",
  "dir": ".",
  "image": "ghcr.io/org/my-node-api",
  "backend_stack": "nodejs"
}
```

`backend_stack` accepted values:

- `nodejs`
- `nestjs`

Secrets expected by the central pipeline:

- `SONAR_TOKEN`
- `SONAR_ORGANIZATION`
- `SONAR_PROJECT_KEY`
- `GH_PR_TOKEN`
- `K6_CLOUD_TOKEN`
- `K6_CLOUD_PROJECT_ID`

## Branch Flow

```text
test -> uat -> main
```

## Docker

```bash
docker build -t tribe-backend-node .
docker run --rm -p 3000:3000 --env-file .env tribe-backend-node
```
