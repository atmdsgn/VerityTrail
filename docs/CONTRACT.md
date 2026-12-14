# VerityTrail Worker Contract

This document freezes the application/worker boundary for the first
implementation slice. Changes require an agreed migration and an update to
this document.

## Jobs

The frontend creates jobs only through protected RPCs. The worker claims jobs
with a lease and updates progress, status, and pipeline output.

| Type | Payload | Worker responsibility |
|---|---|---|
| `ingest_version` | `{ "version_id": uuid }` | Verify the stored hash, validate the file, extract pages/spans/full text, and set extraction status. |
| `run_comparison` | `{ "run_id": uuid }` | Validate the snapshot, diff the selected source versions, prioritize changes, retrieve affected passages, and optionally create AI drafts. |
| `ai_retry` | `{ "alert_id": uuid }` | Retry only the AI step for one alert. |

Job statuses are `queued`, `running`, `partial`, `complete`, and `failed`.
Jobs are idempotent and may be retried up to their configured attempt limit.

## Version statuses

`pending` means queued for extraction; `extracting` means work is in progress;
`complete` means all pages are readable; `incomplete` means one or more pages
are unreadable; `failed` means extraction failed; and `rejected` means worker
validation rejected the upload. `extraction_message` must be actionable plain
English.

## Comparison lifecycle

The worker reports these stages in order:

`validate` (5%), `prepare` (15%), `diff` (40%), `priority` (50%), `retrieve`
(75%), `ai` (95%), and `finalize` (100%).

`complete` means every required stage succeeded, or AI was intentionally off.
`partial` means retrieval or AI had a per-change failure. `failed` means a
validation through priority stage failed. The frontend must never display a
partial run as complete.

## Evidence contract

Every quote is addressed by a stored span ID, version ID, page, and character
offsets into the version's full text. The worker writes pipeline output only.
The browser cannot write spans, changes, alerts, full text, or review fields.

The worker never writes `review_state`, `review_revision`,
`priority_overridden`, or `review_decisions`. AI output is advisory and must
carry validated cited span IDs.

## Review and export boundary

Review decisions are append-only and submitted through a protected RPC with an
expected revision. Export runs on the server using the user's session and must
verify every referenced span before emitting any format.
