# VerityTrail Architecture

Status: target architecture for the current repository

Last reviewed: 2026-12-14

## 1. Executive summary

VerityTrail should be implemented as a secure, evidence-first modular monolith:

- Next.js App Router and TypeScript own the web experience, authentication flow,
  server-side export, and the thin application boundary.
- Supabase owns authentication, PostgreSQL, Row Level Security (RLS), private
  object storage, and the durable job queue.
- A separate Python worker owns document extraction, span generation, version
  diffing, priority rules, retrieval, and optional AI drafting.
- The browser reads through RLS and writes through narrow, validated RPCs. It
  never writes pipeline output or review fields directly.
- Every user-visible claim is anchored to stored document spans. An export
  validates those spans before emitting anything.

This is intentionally a modular monolith at the product boundary. It keeps
authorization, comparison state, evidence rendering, and export behavior close
enough to test together while leaving the CPU/model-heavy pipeline isolated so
it can scale and fail independently.

## 2. What exists today

The checked-in implementation is a Next.js 15 / React 19 / TypeScript starter:

| Area | Current state |
| --- | --- |
| Runtime | Next.js App Router, React strict mode |
| Routes | `/` only |
| UI | Placeholder card in `src/app/page.tsx` |
| Styling | One small global stylesheet in `src/app/globals.css` |
| Metadata | Basic title and description in `src/app/layout.tsx` |
| Data/auth | Not implemented |
| Supabase | Not initialized |
| Worker/queue | Not implemented |
| Tests/CI | No test scripts or CI workflow |
| Package manager | npm, evidenced by `package-lock.json` |

The two existing guides describe the intended product and design system. They
are specifications, not evidence that those features already exist. The plan
in `plan.md` starts from this baseline.

## 3. Product boundaries

### In scope

VerityTrail lets an authorized workspace:

1. register source documents and uploaded versions;
2. upload a collection of related materials;
3. explicitly select an earlier and later source version;
4. compare the selected versions asynchronously;
5. find potentially affected passages in the selected material snapshot;
6. inspect exact old, new, and affected wording with page evidence;
7. record an append-only human review decision;
8. export a verifiable evidence pack.

### Out of scope

VerityTrail is not a legal authority, official notice publisher, crawler, public
chatbot, auto-correction system, completeness guarantee, voter-data system, or
political-targeting system. Source URLs are references only; the product does
not fetch them.

AI text is a draft for a human reviewer. It cannot set review state and it must
be absent or explicitly marked unavailable when it cannot be verified.

## 4. System context

```mermaid
flowchart LR
    User[Reviewer or curator] --> Browser[Browser]
    Browser --> Web[Next.js application]
    Web --> Auth[Supabase Auth]
    Web --> DB[(Supabase Postgres + RLS)]
    Web --> Storage[(Private Supabase Storage)]
    Web --> Export[Server-side Evidence Pack exporter]
    Export --> DB
    Export --> Storage
    Worker[Python pipeline worker] --> Queue[Jobs table / RPCs]
    Worker --> DB
    Worker --> Storage
    Worker --> Model[Optional model provider]
```

### Trust boundaries

- The browser is untrusted. It supplies user input and session credentials only.
- The Next.js server runs with the user's session for normal reads and exports.
- Supabase RLS is the authoritative workspace boundary, not hidden UI controls.
- The service-role credential is server/worker-only. It must never be exposed as
  a `NEXT_PUBLIC_*` value or imported into client code.
- The worker is trusted to write pipeline output, but not review decisions.
- AI output is untrusted content until its citations are validated against spans.

## 5. Runtime and module architecture

### 5.1 Next.js application

Use route groups to separate public/authenticated concerns:

```text
src/
├─ app/
│  ├─ (auth)/login/page.tsx
│  ├─ (app)/layout.tsx
│  ├─ (app)/page.tsx                         # Overview
│  ├─ (app)/sources/page.tsx
│  ├─ (app)/sources/[id]/page.tsx
│  ├─ (app)/collections/page.tsx
│  ├─ (app)/collections/[id]/page.tsx
│  ├─ (app)/runs/[runId]/page.tsx
│  ├─ (app)/runs/[runId]/export/page.tsx
│  ├─ (app)/alerts/[alertId]/page.tsx
│  └─ api/
│     ├─ comparisons/[id]/export/route.ts
│     ├─ versions/[id]/original/route.ts
│     └─ workspace/purge/route.ts
├─ components/
│  ├─ app-shell/
│  ├─ evidence/
│  ├─ forms/
│  ├─ runs/
│  ├─ sources/
│  └─ ui/
├─ lib/
│  ├─ supabase/browser.ts
│  ├─ supabase/server.ts
│  ├─ queries/
│  ├─ export/
│  ├─ copy.ts
│  ├─ errors.ts
│  ├─ format.ts
│  └─ database.types.ts
└─ styles/tokens.css
```

Keep server and client responsibilities explicit:

- Server components load initial workspace-scoped data and render stable page
  structure.
- Client components own forms, filters, polling, tabs, drawers, and optimistic
  interaction where needed.
- Query functions are centralized in `src/lib/queries`; components do not
  construct ad hoc Supabase calls.
- The API routes are narrow server capabilities, not a second general-purpose
  backend. They are needed for signed URLs, export generation, and destructive
  workspace purge.

### 5.2 Supabase data domains

The database is organized around four domains:

| Domain | Core tables | Responsibility |
| --- | --- | --- |
| Identity and tenancy | `profiles`, `workspaces`, `workspace_members` | Users, roles, workspace isolation, AI/retention settings |
| Inputs and extraction | `source_documents`, `collections`, `materials`, `file_blobs`, `document_versions`, `pages`, `spans` | Uploaded inputs, deduplication, page coverage, evidence-addressable text |
| Pipeline output | `comparison_runs`, `changes`, `alerts`, `jobs`, `ai_cache` | Immutable run scope, diff output, material matches, async execution |
| Human audit and delivery | `review_decisions`, `export_events` | Append-only decisions, export audit trail, reproducible hand-off |

Important relationships:

```mermaid
erDiagram
    WORKSPACES ||--o{ WORKSPACE_MEMBERS : has
    WORKSPACES ||--o{ SOURCE_DOCUMENTS : owns
    WORKSPACES ||--o{ COLLECTIONS : owns
    SOURCE_DOCUMENTS ||--o{ DOCUMENT_VERSIONS : versions
    COLLECTIONS ||--o{ MATERIALS : contains
    MATERIALS ||--o{ DOCUMENT_VERSIONS : versions
    DOCUMENT_VERSIONS ||--o{ PAGES : contains
    DOCUMENT_VERSIONS ||--o{ SPANS : contains
    COMPARISON_RUNS ||--o{ CHANGES : produces
    CHANGES ||--o{ ALERTS : matches
    ALERTS ||--o{ REVIEW_DECISIONS : records
    COMPARISON_RUNS ||--o{ EXPORT_EVENTS : audits
```

`comparison_runs.collection_snapshot` is a deliberate denormalized snapshot.
It freezes exactly which material versions were considered, including excluded
materials and exclusion reasons. Later uploads or removals must not change an
existing run.

### 5.3 Pipeline worker

The worker consumes jobs from the `jobs` table using a lease-based claim
function. It executes these idempotent job types:

| Job | Worker responsibility |
| --- | --- |
| `ingest_version` | Download by workspace/hash path, verify SHA-256, validate, extract pages/spans, set extraction status |
| `run_comparison` | Validate snapshot, diff old/new spans, prioritize changes, retrieve affected passages, optionally create AI drafts |
| `ai_retry` | Retry the AI step for one alert without rerunning the whole comparison |

The worker updates progress and pipeline metadata, but it must never write
`review_state`, `review_revision`, `priority_overridden`, or
`review_decisions`. Deterministic change keys and alert IDs make retries safe.

The cross-repository interface is the job payload plus the documented row
shapes/status values in the frontend implementation guide. Freeze that contract
in `docs/CONTRACT.md` before worker integration. The worker handoff document is
not currently checked into this repository, so any missing worker detail remains
an integration decision rather than an assumed implementation.

## 6. Authorization and write boundaries

Every table and the storage bucket must be workspace-scoped and protected by
RLS. Cross-workspace identifiers should behave as not found, so the UI does not
leak that a record exists elsewhere.

### Role model

- `curator`: manages sources/materials and can create or retry comparisons.
- `reviewer`: reads evidence and submits decisions.
- `admin`: curator/reviewer permissions plus workspace administration and purge.

The UI may hide unavailable actions, but the database/RPC layer must enforce
the same matrix.

### Write policy

| Capability | Browser direct | Authenticated RPC | Worker/service role | Server route |
| --- | --- | --- | --- | --- |
| Read workspace data | RLS | — | — | — |
| Create source/collection | Limited RLS | Optional validation | — | — |
| Register uploaded version | No | `register_*_version` | — | — |
| Write extraction/diff/AI output | No | No | Yes | — |
| Create/claim jobs | No | Create via domain RPC | Claim/heartbeat/finish | — |
| Submit review decision | No | `submit_decision` | Never | — |
| Override priority | No | `override_priority` | Never | — |
| Export | No | Read through session | — | `/api/comparisons/[id]/export` |
| Original file access | No | — | — | Signed-URL route |
| Workspace purge | No | — | — | Admin-only server route |

All protected RPCs should be `SECURITY DEFINER`, set `search_path = public`,
have explicit grants, validate membership/role, and return stable error codes.
Use idempotency keys for uploads and comparison creation.

## 7. Core workflows

### 7.1 Upload and ingestion

```text
Curator selects file
  -> browser validates type/size and hashes bytes
  -> browser uploads to private storage at {workspace_id}/{sha256}
  -> register_*_version RPC validates metadata and creates a job
  -> worker verifies hash and extracts pages/spans
  -> UI polls version status and renders queued/extracting/ready/incomplete/failed/rejected
```

The browser checks are for feedback only. The worker is authoritative on file
validity. Filenames are metadata, never storage object paths.

### 7.2 Comparison

1. The curator selects two source versions, a collection, and confirms which is
   earlier/later.
2. `preflight_comparison` validates context, extraction completeness, and
   collection eligibility.
3. `create_comparison` creates an immutable snapshot and an idempotent job.
4. The worker runs its stages and updates progress.
5. The UI displays explicit queued, running, partial, failed, complete, no
   changes, and no matches states.

The system must never infer document order from upload time and must never turn
"no matches" into a claim that every material is current.

### 7.3 Evidence and review

An alert joins one change to one material passage. The evidence screen shows:

- old wording;
- new wording; and
- the potentially affected material passage.

Each quote resolves to a stored span, page, and version. AI blocks are visually
and semantically separate from verified source text. A review is submitted with
an expected revision and a reason; a stale revision returns a conflict rather
than silently overwriting another reviewer.

### 7.4 Export

The export route loads the run and selected alerts under the user's session,
verifies every referenced span against the version's full text, constructs one
`EvidencePack` object, and renders HTML, CSV, JSON, or a print-friendly brief.
If any span is unverifiable, the route fails with `EVIDENCE_UNVERIFIABLE` and
emits no partial export. All formats must derive from the same pack object.

## 8. Frontend and design architecture

The design system already defines the intended visual language: calm working
paper, serif source text, sans-serif interface text, explicit status labels,
strong focus states, and no decorative gradients. Implement those rules as
tokens and reusable primitives rather than page-specific values.

Foundational primitives should include:

- `StatusChip`, `PriorityBadge`, `ChangeTypeLabel`, `FlagChips`,
  `CategoryLabel`, and `DemoBadge`;
- `EmptyState`, `ErrorState`, `ScopeBanner`, and `NotClaimedPanel`;
- accessible `Dialog`, `Tabs`, `RadioGroup`, `Select`, and `Drawer` wrappers;
- `DiffText`, `PageCoverageGrid`, `EvidenceDrawer`, and `AiDraftBlock`.

The evidence view is the product's highest-value screen. Preserve the visual
distinction between quoted document text and tool commentary, and make every
meaningful state readable without relying on color.

## 9. Reliability, security, and privacy

- RLS on every application table; no anonymous data access.
- Private storage with short-lived signed URLs (60 seconds or less).
- Service role key only in server/worker environments.
- Server-side validation for all RPC input, plus client-side validation for UX.
- Upload limit, page limit, material/source capacity, and rights confirmation.
- Append-only review history and optimistic concurrency on alert revisions.
- Idempotent jobs, leases, heartbeats, retry limits, and explicit partial status.
- No source URL crawling and no voter-data fields.
- AI disabled by default until provider retention terms are documented.
- Escape HTML and neutralize spreadsheet formulas in CSV exports.
- `no-store`, `nosniff`, and safe content-disposition headers on exports.
- Admin purge removes database rows, storage objects, and derived caches.
- Security headers, rate limiting, structured request IDs, and audit events are
  release requirements rather than future polish.

## 10. Testing and operations

Test at the boundaries where failures would be costly:

| Layer | Test focus |
| --- | --- |
| Type/lint | Strict TypeScript, Next lint, formatting |
| Unit | Diff offset segmentation, formatters, error mapping, export escaping |
| Component | Empty/error/partial/AI states, keyboard behavior |
| SQL/RLS | Workspace isolation, role matrix, append-only decisions, RPC errors |
| Integration | Upload → ingestion status → preflight → run polling |
| End to end | Compare → inspect evidence → decide → export |
| Accessibility | Keyboard walkthrough, focus management, axe, reduced motion, contrast |
| Worker contract | Fixtures for extraction, offsets, status transitions, retry idempotency |

Record pipeline version, model version, prompt version, stage timings, errors,
and AI usage on a run. Logs must contain request/job/run IDs but not document
contents or secrets.

Recommended deployment split:

- Next.js on a platform suited to App Router/server functions, such as Vercel.
- Supabase-managed Postgres/Auth/Storage.
- Python worker on an independently managed process/container with access to
  the Supabase service role and model provider.

The exact worker host and model provider remain open decisions. Keep the seeded
demo path working so a worker outage does not block product demonstration.

## 11. Architecture decisions and trade-offs

| Decision | Rationale |
| --- | --- |
| Modular monolith for web + server routes | Keeps auth, RLS reads, evidence UX, and export testable together |
| Supabase as system of record | Provides Auth, Postgres, RLS, Storage, and a durable shared contract quickly |
| Separate Python worker | Fits extraction/diff/model workloads without coupling them to request lifetimes |
| RPCs for protected mutations | Centralizes authorization, validation, idempotency, and concurrency rules |
| Snapshot per comparison | Makes results reproducible when collections change later |
| Span-addressed evidence | Allows every claim/export to be checked against source text |
| AI optional and secondary | Preserves useful deterministic results when AI is disabled or unavailable |
| npm for the current repository | Matches the checked-in lockfile; do not mix npm and pnpm without an explicit migration |

## 12. Known gaps and implementation risks

1. The intended schema and application routes are not present yet; the current
   app cannot execute the product workflow.
2. Existing guide examples contain more design/specification detail than the
   repository has implementation scaffolding for.
3. The worker handoff is referenced but not checked in; contract sign-off is a
   prerequisite for integration.
4. There is no local Supabase configuration, generated database type file, test
   harness, or CI workflow.
5. The guide names pnpm while the repository has an npm lockfile. This must be
   resolved before dependency installation is automated.
6. AI retention, hosting, and spend controls are still decisions, not defaults
   that should be silently enabled.

The execution order and exit gates for closing these gaps are in `plan.md`.

## 13. Source documents

- [Frontend and Supabase implementation guide](docs/VerityTrail_Frontend_Implementation_Guide.md)
- [Design system](docs/VerityTrail_Design_System.md)
- [Project README](README.md)
- [Implementation plan](plan.md)
