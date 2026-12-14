# VerityTrail Implementation Plan

Status: proposed execution plan

Last reviewed: 2026-12-14

## 1. Starting point

The repository is a clean Next.js placeholder. Only the following currently
work: the root page renders, the layout supplies basic metadata, and the global
stylesheet provides placeholder styling. No product phase has started.

The implementation guide and design system define the target behavior. This
plan turns them into staged work with dependencies and exit gates. It assumes
npm because the repository contains `package-lock.json`; if the team chooses
pnpm, make that a single explicit F0 migration and replace the lockfile before
adding more dependencies.

## 2. Outcome and definition of done

The MVP is done when an authorized curator can use seeded or real input data to
complete this path:

```text
login → register/upload versions → wait for extraction → preflight
→ confirm old/new order → run comparison → inspect evidence
→ submit a concurrent-safe decision → export a verifiable evidence pack
```

The release must also demonstrate:

- strict workspace isolation with RLS;
- truthful queued, partial, failed, empty, no-match, and AI-unavailable states;
- no direct client writes to protected pipeline/review data;
- append-only decision history and stale-write conflict handling;
- every export citation passing span verification;
- keyboard-accessible, color-independent UI;
- a seeded demo that works with AI and the worker unavailable.

Every phase is complete only when its code, tests, documentation, generated
types, and exit gate are green. Keep `docs/PROGRESS.md` and
`docs/DECISIONS.md` current once those files are created.

## 3. Workstream map

```mermaid
flowchart LR
    F0[Foundation + contract] --> F1[Auth, tenancy, sources, collections]
    F1 --> F2[Demo seed + purge]
    F2 --> F3[Uploads + ingestion]
    F3 --> F4[Preflight + run shell]
    F4 --> F5[Comparison + Inbox]
    F5 --> F6[Evidence + AI states]
    F6 --> F7[Review + concurrency]
    F7 --> F8[Export + run details]
    F8 --> F9[Hardening + worker integration]
```

The database contract and demo seed unblock parallel UI work. Do not start
worker integration before the contract, migrations, and fixtures are stable.

## 4. Phase plan

### F0 — Foundation and contract freeze

Goal: make the repository ready for product work and freeze the database/worker
boundary.

Deliverables:

- Add the chosen UI/data/test dependencies and scripts while keeping one package
  manager.
- Add Tailwind or the selected token implementation, design tokens, fonts, and
  accessible app shell primitives.
- Initialize Supabase and add migrations for schema, RLS, RPCs, Storage, and
  worker queue.
- Add browser/server Supabase clients, session middleware, generated database
  types, error mapping, and canonical copy.
- Create `docs/CONTRACT.md` from the job/status/data-shape contract and record
  worker-team sign-off in `docs/DECISIONS.md`.
- Add lint, typecheck, unit test, browser test, accessibility test, and database
  reset scripts; add CI.

Exit gate:

- `npm run lint` and `npx tsc --noEmit` pass.
- Local Supabase reset applies every migration cleanly.
- RLS denies anonymous access and cross-workspace reads.
- Append-only review decisions cannot be updated/deleted.
- Protected RPCs return stable error codes and are not executable by anonymous
  clients.
- Contract review is recorded.

### F1 — Auth, tenancy, sources, and collections

Goal: establish the secure authenticated shell and input metadata screens.

Deliverables:

- `/login`, cookie session refresh, route protection, no-workspace state, and
  role-aware action visibility.
- Authenticated layout with header, primary navigation, demo banner, footer,
  skip link, responsive menu, and required metadata.
- Overview v1 with workspace context, counts, latest runs placeholder, coverage
  statement, retention note, and non-claims panel.
- Sources list/create/detail screens with provenance state and version table.
- Collections list/create/detail screens and material metadata forms.
- Zod schemas and accessible form errors.
- RLS tests for curator/reviewer/admin across two workspaces.

Exit gate: a seeded authenticated user can log in, create a source and
collection, and cannot see or mutate another workspace's data.

### F2 — Demo seed and purge

Goal: decouple UI development from the worker and make all later states
reproducible.

Deliverables:

- Seed workspace, users/memberships, source versions, collection/material
  versions, pages, spans, changes, alerts, decisions, and representative runs.
- Include fixtures for complete, incomplete, rejected, partial, failed, no
  changes, no matches, demo, and each AI status.
- Add a deterministic `seed-demo` script and a verifier that checks every
  seeded span offset against `full_text`.
- Add admin-only purge route/UI and database/storage cleanup tests.

Exit gate: one command produces a complete demo workspace and every planned
screen has meaningful data without a worker or model provider.

### F3 — Uploads and ingestion UI

Goal: take a file from the browser through private storage to a visible worker
status.

Deliverables:

- Private `documents` bucket with workspace-scoped policies and hash-only object
  paths.
- Client file checks for size, PDF/strict UTF-8 type, NUL bytes, and rights
  confirmation.
- SHA-256 hashing, direct browser upload, `register_source_version`, and
  `register_material_version` RPC flows.
- Capacity limits, deduplication/warnings, optimistic queued rows, and polling.
- Version table with published/uploaded timestamps, status chips, warnings, and
  page coverage grid.
- Fake-worker test helper for completing/rejecting ingestion in browser tests.

Exit gate: upload → queued → ready/incomplete/rejected works end to end, with
workspace/role/capacity/deduplication tests passing.

### F4 — Preflight, comparison creation, and run shell

Goal: prevent invalid comparisons and make async run progress visible.

Deliverables:

- `build_snapshot`, `preflight_comparison`, `create_comparison`, and
  `request_run_retry` RPCs.
- Pair picker with explicit earlier/later confirmation and debounced preflight.
- Blockers and recovery text for same version, context mismatch, incomplete
  version, and empty collection.
- Immutable collection snapshot at run creation.
- `/runs/[runId]` shell with scope banner, status/progress/stage, polling,
  partial/failed states, and role-gated retry.
- Idempotency-key handling for repeated create clicks.

Exit gate: AC03-style tests pass; Compare stays disabled for blockers and the
run remains reproducible after later collection changes.

### F5 — Comparison and Inbox

Goal: expose deterministic diff results and affected-material matches.

Deliverables:

- Run queries, URL-synchronized filters, change grouping, expandable alert
  rows, priority/category/review/confidence filters.
- `DiffText` with safe range segmentation, overlap handling, Unicode tests,
  visible legend, and screen-reader annotations.
- Status chips, category/flag/type labels, candidate counts, and material
  passage snippets.
- Explicit loading, queued/running, complete, partial, failed, no changes, and
  no matches states.
- Memoized rows and measured virtualization only if needed.

Exit gate: seeded runs show exact old/new wording, page references, affected
passages, and honest empty/partial states; no forbidden completeness language
appears.

### F6 — Evidence view and AI states

Goal: provide a complete evidence trail before enabling review mutations.

Deliverables:

- `/alerts/[alertId]` three-pane evidence view, responsive tabs, page links,
  highlight rendering, and evidence drawer.
- `get_span_context` RPC and short-lived signed original-file route.
- AI draft block for all six AI states, with cited-span buttons and explicit
  review-required/unavailable wording.
- Match reasons and ranking-aid explanation.
- Keyboard focus return for drawers/dialogs and accessible live regions.

Exit gate: a reviewer can reach exact evidence without AI; every AI fixture
renders the correct state and no AI block appears without its label.

### F7 — Decisions, priority overrides, and concurrency

Goal: make human review durable, auditable, and safe under concurrent editing.

Deliverables:

- `submit_decision` and `override_priority` RPCs with role checks, minimum
  reason length, expected revision, and append-only history.
- Decision form, history, priority override control, and conflict dialog.
- Preserve typed reasons through a conflict and allow explicit re-submit against
  the newer revision.
- Confirm direct table writes from client roles are blocked.
- Re-fetch inbox/overview counts after a successful mutation.

Exit gate: two sessions with the same revision yield exactly one success and one
`REVISION_CONFLICT`; decisions persist across refresh and never carry into a new
run.

### F8 — Evidence Pack export and run details

Goal: produce consistent, auditable exports from verified evidence.

Deliverables:

- `verify_spans` RPC and server-side `buildEvidencePack`.
- Shared EvidencePack schema and HTML, print/PDF, CSV, and JSON renderers.
- `/api/comparisons/[id]/export` with GET/POST, selection limits, session/RLS,
  inline/attachment disposition, safe headers, and `export_events`.
- Run details page showing snapshot included/excluded items, timings, errors,
  pipeline/model/prompt versions, and AI usage.
- Warnings for unreviewed selections and partial runs.
- HTML escaping, CSV formula neutralization, schema validation, and tampered
  span failure tests.

Exit gate: all formats are field-for-field consistent from the same pack; an
unverifiable span prevents output; a cross-workspace run returns not found.

### F9 — Hardening, integration, and release

Goal: verify the product under real security, accessibility, and worker
conditions.

Deliverables:

- Full keyboard/axe/contrast/reduced-motion pass on all screens.
- Security headers, CSP strategy, request IDs, upload/export rate limiting, and
  secret/bundle checks.
- Admin purge verification including storage objects and derived caches.
- Worker integration milestones: real ingestion, real diff, retrieval/alerts,
  guarded AI states, and benchmark metadata.
- Measured progress visibility and run duration reporting.
- Usability protocol and demo fallback using seeded AI-off data.
- README updated with supported scope, limits, setup, and measured results.

Exit gate: acceptance criteria and security checklist are green or have
documented exceptions; demo works with the worker or seeded fallback.

## 5. Immediate task breakdown

The first implementation slice should be small and verifiable:

1. Confirm npm versus pnpm and record the choice in `docs/DECISIONS.md`.
2. Add `typecheck`, `test`, `test:e2e`, and `format:check` scripts without
   changing product behavior.
3. Add the first app-shell tokens and accessible shell while preserving `/`.
4. Initialize Supabase config and write the schema/RLS migrations in small,
   reviewable commits.
5. Generate database types and implement typed browser/server clients.
6. Add the contract document and a minimal seeded workspace.
7. Run the F0 exit gate before building product screens.

Do not add an AI provider, public storage, crawler, or broad REST API during
this slice. Those decisions would expand the trust boundary before the core
evidence path is protected.

## 6. Testing matrix

| Area | Required checks | First phase |
| --- | --- | --- |
| Build hygiene | lint, strict typecheck, formatting | F0 |
| Tenancy | anonymous denial, cross-workspace not-found behavior, role matrix | F0–F1 |
| Ingestion | file validation, hash/dedupe, status transitions, page coverage | F3 |
| Comparison | blockers, explicit order, snapshot immutability, idempotency | F4 |
| Diff/evidence | offsets, page/span links, empty and partial states | F5–F6 |
| Review | append-only history, revision conflicts, new-run reset | F7 |
| Export | shared pack, span verification, escaping, headers | F8 |
| Accessibility | keyboard path, focus, axe, contrast, reduced motion | F0, F5–F9 |
| Worker contract | fixture outputs, progress, retry idempotency, AI citations | F2, F9 |

Name acceptance tests with the relevant criterion, for example
`test_AC04_stale_decision_returns_409`.

## 7. Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Worker contract drifts from UI assumptions | Broken evidence or polling | Freeze `docs/CONTRACT.md`; use fixtures and versioned migrations |
| RLS is added late | Data exposure and rework | Build/test tenancy before product screens |
| Full text and offsets become inconsistent | Unverifiable exports | Worker span verification and export fail-closed behavior |
| Long runs outlive request lifetimes | Timeouts or duplicate output | Lease-based jobs, heartbeats, deterministic IDs, polling |
| AI is unavailable or too costly | Missing core workflow | AI-off deterministic path and seeded fallback |
| Collection changes alter historical results | Non-reproducible review | Persist immutable collection snapshots |
| Design details diverge across screens | Hard-to-review product | Build primitives/tokens before feature pages |
| npm/pnpm split | Non-reproducible installs | Choose one manager in F0 and commit one lockfile |
| Sensitive data leaks in logs/exports | Privacy incident | Redacted structured logs, private storage, export tests, purge verification |

## 8. Documentation and commit discipline

Create and maintain these documents as the work progresses:

- `docs/PROGRESS.md`: phase, task, owner, status, evidence, and exit-gate link.
- `docs/DECISIONS.md`: deviations and unresolved product/hosting/AI choices.
- `docs/CONTRACT.md`: frozen worker/database contract.
- `docs/TRACEABILITY.md`: requirement → implementation → test mapping.
- `docs/DATA_HANDLING.md`: AI provider retention and deletion policy before AI is
  enabled.

Use one focused commit per task or cohesive vertical slice. Recommended format:

```text
F<phase>: <task id> <short summary>
```

For this documentation task, use a descriptive docs-only commit after the files
are reviewed and validation commands pass.

## 9. Current progress

| Phase | Status | Evidence |
| --- | --- | --- |
| F0 | Planned | Starter repository only |
| F1 | Planned | No auth or data routes present |
| F2 | Planned | No seed or purge tooling present |
| F3 | Planned | No storage or upload flow present |
| F4 | Planned | No comparison/RPC layer present |
| F5 | Planned | Placeholder page only |
| F6 | Planned | No evidence/AI UI present |
| F7 | Planned | No review mutation path present |
| F8 | Planned | No exporter present |
| F9 | Planned | No CI, worker integration, or release hardening present |

## 10. References

- [Architecture](architecture.md)
- [Frontend and Supabase implementation guide](docs/VerityTrail_Frontend_Implementation_Guide.md)
- [Design system](docs/VerityTrail_Design_System.md)
