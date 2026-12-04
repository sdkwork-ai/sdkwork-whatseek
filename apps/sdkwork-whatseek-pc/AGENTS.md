# Repository Guidelines — apps/sdkwork-whatseek-pc

## SDKWORK Soul

Agent execution follows `../../../sdkwork-specs/SOUL.md`: specs before memory, dictionary before context, evidence before completion, stop on ambiguity.

## SDKWORK Standards

Use `../../../sdkwork-specs/README.md` and `../../../sdkwork-specs/AGENTS_SPEC.md` as the global authority. Load only the task-specific standards selected by the root matrix. Repository entrypoint: `../../AGENTS.md`.

## Application Identity

App surface: `sdkwork-whatseek-pc` — the desktop-class PC client of WhatSeek (问寻). Domain `whatseek`; five navigation-rail destinations owned by capability packages; shell owns navigation chrome.

## Local Dictionary Structure

- `src/` stays thin (bootstrap/shell entry only); all business behavior lives in `packages/sdkwork-whatseek-pc-*`. Dependency direction: core/commons → shell → capability packages → root src. Internal deps use `workspace:*`; third-party deps use `catalog:`.
- Source configuration: `etc/sdkwork.deployment.config.json` + `etc/browser/runtime-env.<profileId>.json` — `etc/` is this deployable root's source configuration.
- `specs/component.spec.json` is the app-root machine contract; capability packages own their own `specs/`.

## Documentation Canon

Repository Canon: `../../docs/README.md`; product `../../docs/product/prd/PRD.md`; architecture `../../docs/architecture/tech/TECH_ARCHITECTURE.md`.

## Spec Resolution Order

Use dynamic progressive loading: read this file, then the app declaration (`agent.app.config.json`) and nearest component specs when relevant, then the task row in `../../../sdkwork-specs/README.md`, then only selected standards, and implementation files last. Language-specific standards load on demand only.

## Required Specs By Task Type

- New screen/destination: `../../../sdkwork-specs/APP_PC_ARCHITECTURE_SPEC.md` §10–§11, `../../../sdkwork-specs/APP_PC_REACT_UI_SPEC.md`, `../../../sdkwork-specs/FRONTEND_CODE_SPEC.md` (five UI states §11)
- TypeScript: `../../../sdkwork-specs/TYPESCRIPT_CODE_SPEC.md`; language specs are on-demand only
- Styling: `../../../sdkwork-specs/TAILWIND_CSS_INTEGRATION_SPEC.md`, `../../../sdkwork-specs/THEME_DARKMODE_SPEC.md` (no raw light utilities without dark counterparts; single `@import "tailwindcss"` in `src/index.css`)
- i18n: `../../../sdkwork-specs/I18N_SPEC.md` §6 (`src/i18n/<locale>/<domain>/<capability>/` per package; no locale monoliths)
- List/search: `PAGINATION_SPEC.md`
- Tests: `../../../sdkwork-specs/TEST_SPEC.md` §4, `../../../sdkwork-specs/FRONTEND_CODE_SPEC.md` §11 (Testing Library, behavior-sentence names, five states)
- Commands/workflows: `../../../sdkwork-specs/PNPM_SCRIPT_SPEC.md`, `../../../sdkwork-specs/GITHUB_WORKFLOW_SPEC.md`
- Config/profiles: `../../../sdkwork-specs/SOURCE_CONFIG_SPEC.md`, `../../../sdkwork-specs/ENVIRONMENT_SPEC.md` (Vite mode = `<profile>.<environment>`, outDir `dist/<profile>/<env>/`)

## Code Style Rules

UI → hooks/services → injected ports (`getWhatseekClient`); components never construct clients, raw HTTP, or auth headers. Public exports stay at each package's `src/index.ts`. TypeScript strict family is mandatory; `any` is forbidden in public APIs.

## Build, Test, and Verification

```bash
pnpm typecheck && pnpm test && pnpm build:dev
node ../../../sdkwork-specs/tools/check-pagination.mjs --workspace ../..
```

Standards checks wired at the repository root: `pnpm check`. List and search work routes to `../../../sdkwork-specs/PAGINATION_SPEC.md`; request bounded server pages and run `check-pagination.mjs` once server pagination exists.

## Agent Execution Rules

Follow `../../../sdkwork-specs/SOUL.md`; develop on `main`; capture verification evidence before claiming completion.

## App SDK Consumer Imports Routing

First SDK family landed (2026-10-06): the messages and contacts capabilities consume the sdkwork-im composed consumer package `@sdkwork/im-sdk` (open/domain API family `sdkwork-im-sdk`, `/im/v3/api`; declared in the PC core component spec `sdkDependencies` with credential mode `protected-open-api-api-key-or-dual-token`, consumed through `sdkClients: ["@sdkwork/im-sdk"]` at the messages and contacts feature packages). Import only `@sdkwork/im-sdk` (never generator transport names or deep `generated/server-openapi` paths); consumer import naming, composed-facade rules, and verification: `../../../sdkwork-specs/APP_SDK_INTEGRATION_SPEC.md` §9. Generated clients are constructed only in the app shell bootstrap (`src/bootstrap/sdkClients.ts`) and injected into capability packages as ports; UI components never construct clients, parse tokens, or set auth headers. The driver activates when `sdkworkImApiBaseUrl` is declared in `etc/browser/runtime-env.*.json`; empty (all standalone profiles) keeps the Phase-1 mock clients. Additional SDK families follow the same section.

## HTTP API Contract Routing

All SDKWork-owned HTTP contracts follow `../../../../sdkwork-specs/API_SPEC.md` section 4.5 and sections 14-16 (response envelope, list/command input, ProblemDetail errors, int64 wire contract, operation patterns). Generated HTTP SDKs unwrap `data` by default and expose typed numeric `ProblemDetail.code`/`traceId` on errors. Route envelope, error, and pagination work to the global spec — do not copy the normative body here. Before completing API contract, SDK generation, or frontend service work, run the operation-pattern and response-envelope checks wired in `../../../../sdkwork-specs/API_SPEC.md`.
## Human Review Rules

Human review before landing: contract/boundary changes, new packages, theme token changes, dependency additions, destructive operations, release actions.

## Main-Branch Development

Authority: `../../../sdkwork-specs/REPOSITORY_BASELINE_SPEC.md`. Develop on `main` directly.

<!-- SDKWORK-TENANT-IDENTITY-STANDARD: v1 -->
## Tenant Identity Is Server-Resolved (API_SPEC §10, FRONTEND_SPEC §6)

The caller's tenant and organization are resolved by the server from the verified credential.
A client does not choose them.

- A client MUST NOT supply `tenantId`, `organizationId`, `tenant_id`, `organization_id`,
  `X-Tenant-Id`, or an equivalent value to identify **the caller's own** tenant or organization.
  Ordinary business traffic is authenticated by `Authorization` and `Access-Token` alone; the
  server resolves ambient scope from those credentials. Passing the caller's own tenant id is a
  defect even when the server would verify it, because it creates a second tenant authority that
  disagrees across surfaces — a desktop WebView and a browser tab hold separate token stores — and
  then fails closed for reasons unrelated to the request.
- A client MUST NOT decode a JWT to obtain `tenant_id`, `organization_id`, `user_id`, or any
  authorization-bearing claim and send it as request context. A tenant value the server
  *projected* into a session response MAY be read for display, but it is not a credential.
- The only permitted client-supplied tenant and organization ids are **target** ids of an
  administration operation: tenant or organization CRUD, cross-tenant membership, installation or
  application provisioning, or an organization-scoped business resource the caller is explicitly
  authorized to act in. Those operations are `backend-admin` or platform scoped, declare a
  platform/cross-tenant permission, and are verified server-side; a caller lacking the permission
  is rejected with `40301`/`40303`, never silently defaulted to a scope.
- When a client cannot resolve a tenant projection, it MUST still send the request with its
  credential and let the server resolve scope or reject it. A client-side throw before dispatch is
  a defect: it makes routing, account-group selection, and mock accounts unreachable and surfaces
  as "the request was never sent".

Authority: `../../../sdkwork-specs/API_SPEC.md` section 10, `../../../sdkwork-specs/FRONTEND_SPEC.md` section 6.

Verification (from the repository root):

```bash
node ../../../sdkwork-specs/tools/check-api-operation-patterns.mjs --workspace .
node ../../../sdkwork-specs/tools/sync-agent-tenant-identity-standard.mjs --root . --check
```

The first fails when a protected contract declares a current-tenant selector; the second fails
when this block is out of date.
<!-- /SDKWORK-TENANT-IDENTITY-STANDARD: v1 -->
