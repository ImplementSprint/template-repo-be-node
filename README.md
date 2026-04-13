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
- `RENDER_DEPLOY_HOOK_URL_TEST`
- `RENDER_DEPLOY_HOOK_URL_UAT`
- `RENDER_DEPLOY_HOOK_URL_MAIN`
- `RENDER_HEALTHCHECK_URL_TEST`
- `RENDER_HEALTHCHECK_URL_UAT`
- `RENDER_HEALTHCHECK_URL_MAIN`
- Optional fallback: `RENDER_DEPLOY_HOOK_URL`
- Optional fallback: `RENDER_HEALTHCHECK_URL`

## Branch Flow

```text
test -> uat -> main
```

Push to any of these branches to trigger the central backend pipeline.

## CI/CD Pipeline

### Branch behavior

- `test`: runs quality gates, deploy lanes, Render verification, k6, versioning, and promotion PR creation to `uat`.
- `uat`: runs quality gates, deploy lanes, Render verification, versioning, and promotion PR creation to `main`.
- `main`: runs quality gates, Render verification, k6, and release versioning.

### Pipeline stages

1. Quality gates: lint, typecheck, build, unit tests.
2. Security scan: dependency and license checks.
3. SonarCloud analysis.
4. Docker build and scan lane on `main`.
5. Deploy lanes from central workflow:
  - `deploy-preview` on `test` and `uat`
  - `render-deploy` on `test`, `uat`, and `main`
6. Grafana k6 smoke tests (when enabled).
7. Branch versioning (`test`, `uat`, `main`).
8. Promotion PR creation (`test` -> `uat`, `uat` -> `main`).

## Render Deployment (test/uat/main)

This template delegates deployment to the central reusable backend orchestrator.

### Deployment behavior

1. Caller workflow forwards to `master-pipeline-be.yml` in central-workflow.
2. Push events keep `run_deploy=true` so central deploy lanes stay active.
3. Render lane selects branch-specific deploy hook and health URL.
4. Render lane verifies service health and requires `checks.apiCenter=true` before passing.

### Setup checklist

1. Configure Render services/environments for test, uat, and main targets.
2. Add branch-specific deploy hook secrets:
  - `RENDER_DEPLOY_HOOK_URL_TEST`
  - `RENDER_DEPLOY_HOOK_URL_UAT`
  - `RENDER_DEPLOY_HOOK_URL_MAIN`
3. Add branch-specific health URL secrets:
  - `RENDER_HEALTHCHECK_URL_TEST`
  - `RENDER_HEALTHCHECK_URL_UAT`
  - `RENDER_HEALTHCHECK_URL_MAIN`
4. Optional fallback secrets:
  - `RENDER_DEPLOY_HOOK_URL`
  - `RENDER_HEALTHCHECK_URL`
5. Configure Render runtime variables from `.env.example`.
6. Set `NODE_ENV=production` and `ENABLE_SWAGGER=false` in Render.

Manual workflow dispatch runs are deploy-safe by default (`run_deploy=false`) and can opt in to deployment explicitly.

## Docker

```bash
docker build -t tribe-backend-node .
docker run --rm -p 3000:3000 --env-file .env tribe-backend-node
```
