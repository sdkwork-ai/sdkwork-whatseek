# Repository Guidelines — apps/sdkwork-whatseek-flutter-mobile

## SDKWORK Soul

Agent execution follows `../../../sdkwork-specs/SOUL.md`: specs before memory, dictionary before context, evidence before completion, stop on ambiguity.

## SDKWORK Standards

Use `../../../sdkwork-specs/README.md` and `../../../sdkwork-specs/AGENTS_SPEC.md` as the global authority. Repository entrypoint: `../../AGENTS.md`.

## Application Identity

App surface: `sdkwork_whatseek_flutter_mobile` — the Flutter mobile client (iOS/Android) of WhatSeek (问寻). Domain `whatseek`; five bottom tabs (对话/应用/通讯录/消息/我的) rendered by the shell; runtime target `flutter-android` first, `flutter-ios` in packaging.

## Local Dictionary Structure

- `lib/` stays thin: `main.dart`, `app.dart`, `auth_gate.dart`, `bootstrap/{environment,runtime,sdk_clients,iam_runtime,host_adapters,routes}.dart` — bootstrap owns all composition.
- `packages/sdkwork_whatseek_flutter_mobile_*` — snake_case Dart capability packages (lower snake_case per `../../../sdkwork-specs/NAMING_SPEC.md`); one state pattern per root (controllers/`ChangeNotifier`); platform access only through the typed adapter ports in `bootstrap/host_adapters.dart` — never plugin classes or method channels in feature code.
- `env/sdkwork.<profileId>.json` — dart-define identity files (`--dart-define-from-file`); `config/` — app/host examples; `etc/` — the deployment index.

## Spec Resolution Order

Use dynamic progressive loading: read this file, then the app declaration, then the task row in `../../../sdkwork-specs/README.md`, then only selected standards; implementation files last. Language-specific standards load on demand only.

## Required Specs By Task Type

- Surface work: `../../../sdkwork-specs/FLUTTER_APP_MOBILE_ARCHITECTURE_SPEC.md`, `../../../sdkwork-specs/APP_FLUTTER_UI_SPEC.md`, `../../../sdkwork-specs/APP_CLIENT_ARCHITECTURE_ALIGNMENT_SPEC.md`
- Frontend language standard: `../../../sdkwork-specs/FRONTEND_CODE_SPEC.md`; language specs are on-demand only
- Dart language: `../../../sdkwork-specs/DART_CODE_SPEC.md`; language specs are on-demand only
- Config: `../../../sdkwork-specs/SOURCE_CONFIG_SPEC.md`, `../../../sdkwork-specs/ENVIRONMENT_SPEC.md` (this root owns `etc/` as its deployable-root source configuration)
- Naming: `../../../sdkwork-specs/NAMING_SPEC.md` (lower snake_case with the `flutter_mobile` segment)
- Commands/workflows: `../../../sdkwork-specs/PNPM_SCRIPT_SPEC.md`, `../../../sdkwork-specs/GITHUB_WORKFLOW_SPEC.md`
- List/search: `PAGINATION_SPEC.md` (run `check-pagination.mjs` once server pagination exists)

## Code Style Rules

Route ids come from the core route table and align with H5/PC/mini-program; screens cover loading/empty/validation-error/permission-denied/unknown states; i18n fragments live under `lib/src/i18n/<locale>/<domain>/<capability>/` per package. Shared domain logic lives in the common service family conceptually — the Dart model is a declared mirror asserted by the route alignment test.

## Build, Test, and Verification

```bash
flutter pub get
flutter analyze
flutter test
```

Release preflight: `flutter build apk` / `flutter build appbundle` / `flutter build ipa` (packaging milestone).

## Agent Execution Rules

Follow `../../../sdkwork-specs/SOUL.md`; develop on `main`; capture verification evidence before claiming completion.

## App SDK Consumer Imports Routing

First SDK family landed (2026-10-06): the messages and contacts capabilities consume the sdkwork-im generated Dart SDK through the composed consumer package `im_sdk_composed` (open/domain API family `sdkwork-im-sdk`, `/chat` + `/social` families; declared in the root component spec `sdkDependencies` with credential mode `protected-open-api-api-key-or-dual-token`). Import only `package:im_sdk_composed/im_sdk_composed.dart` (never `im_sdk_generated` transport names directly); consumer import naming, composed-facade rules, and verification: `../../../sdkwork-specs/APP_SDK_INTEGRATION_SPEC.md` §9. Flutter packages MUST use generated Dart/Flutter SDK clients — never TypeScript wrappers or React packages (APP_SDK_INTEGRATION_SPEC.md §3).

The composed client is constructed only in the bootstrap composition root (`lib/bootstrap/sdk_clients.dart`, APP_SDK_INTEGRATION_SPEC.md §1) and injected into the port adapters (`im_messages_client.dart` / `im_contacts_client.dart` in the messages and contacts capability packages), which implement the shared port interfaces in `sdkwork_whatseek_flutter_mobile_core` (`src/ports.dart`); screens and the chat capability never construct clients or touch transport. The driver activates when `SDKWORK_IM_API_BASE_URL` is declared in `env/sdkwork.<profileId>.json`; empty (all standalone profiles) keeps the Phase-1 mock clients. The sibling source SDK family is pinned via `dependency_overrides` (app root + capability `pubspec_overrides.yaml`) — the same sibling-source mechanism as the TypeScript `pnpm-workspace.yaml` registration. Additional SDK families follow the same section.

## HTTP API Contract Routing

All SDKWork-owned HTTP contracts follow `../../../../sdkwork-specs/API_SPEC.md` section 4.5 and sections 14-16 (response envelope, list/command input, ProblemDetail errors, int64 wire contract, operation patterns). Generated HTTP SDKs unwrap `data` by default and expose typed numeric `ProblemDetail.code`/`traceId` on errors. Route envelope, error, and pagination work to the global spec — do not copy the normative body here. Before completing API contract, SDK generation, or frontend service work, run the operation-pattern and response-envelope checks wired in `../../../../sdkwork-specs/API_SPEC.md`.
## Human Review Rules

Human review before landing: route table changes, pubspec dependency additions, platform-adapter contract changes, packaging workflows.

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
