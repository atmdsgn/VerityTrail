# VerityTrail implementation progress

Last reviewed: 2026-12-14

## Current implementation

The repository now contains a deterministic, worker-independent demo path for
the core evidence workflow:

`overview → source/version registration → collection/material registration →
preflight → comparison inbox → evidence → review decision → export`

The browser demo uses local workspace state so the workflow remains usable
without Supabase, a storage bucket, a worker, or an AI provider. Demo records
are visibly marked and resettable from the workspace menu.

## Completed checkpoints

| Area | Commit/checkpoint | Evidence |
| --- | --- | --- |
| Foundation and overview shell | `9e90b11` + polish | Responsive shell, demo banner, overview counts, coverage and non-claims panel |
| Workspace domain and preflight rules | `67f32df` | Demo fixtures, source/collection/material types, blocker logic and tests |
| Sources and collections | `b62dcb7` + polish | Create/detail forms, version history, material snapshot table |
| Upload validation | `b1edfd8` | Type/size/rights validation, SHA-256 hashing, simulated extraction, tests |
| Comparison inbox | `eb7d647` + polish | Run lifecycle, progress/partial/failed states, filters, deterministic diff and matches |
| Evidence review | `e8a138d` + polish | Three panes, responsive tabs, range-safe highlights, drawer, AI states |
| Review decisions | `b8b1776` | Append-only local history, expected revision, conflict dialog, tests |
| Evidence Pack export | `29272fe` + export implementation | HTML/CSV/JSON from one pack, span verification, safe headers, formula guard |

## Verification

The current `main` head passes:

- `npm.cmd run lint`
- `npx tsc --noEmit`
- `npm.cmd run test` — 13 tests across 5 files
- `npm.cmd run build`
- HTTP smoke check for `GET /api/comparisons/run-demo-complete/export?format=json`

## Deliberate follow-up work

The demo path is not a substitute for the production trust boundary. The next
implementation phase should connect the existing UI contracts to Supabase Auth,
RLS, private Storage, protected RPCs, worker jobs, signed original-file access,
and session-scoped export authorization. Those integrations must be added
without removing the seeded fallback.

