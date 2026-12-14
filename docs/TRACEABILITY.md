# VerityTrail traceability

This map records the current frontend/demo implementation against the MVP
requirements. It distinguishes working demo behavior from production
integration that is still pending.

| Requirement | Current implementation | Verification |
| --- | --- | --- |
| Explicit earlier/later version order | `PairPicker` and `preflightComparison` | Domain tests; Compare stays disabled until confirmation and blockers clear |
| Context and extraction blockers | `src/lib/domain.ts` | `src/lib/domain.test.ts` |
| Source and material metadata | Sources and Collections routes/components | Production build routes `/sources` and `/collections` |
| Upload checks and hash | `src/lib/upload.ts`, source/material upload forms | `src/lib/upload.test.ts` |
| Queued/running/partial/failed run states | `InboxPage` status panel and demo run fixtures | Production build route `/runs/[runId]` |
| Deterministic old/new wording and matches | `ComparisonChange`, `ComparisonAlert`, `DiffText` | Inbox UI and range-safe rendering |
| Evidence-first inspection | `EvidencePage`, `EvidenceDrawer` | Production build route `/alerts/[alertId]` |
| AI unavailable/disabled/review-required states | `AiDraftBlock` | Evidence fixtures and Evidence UI |
| Append-only review history and stale revision conflict | `applyDecision`, `DecisionForm` | `src/lib/reviews.test.ts` |
| Verifiable multi-format export | `buildEvidencePack`, route, export screen | `src/lib/export.test.ts`; HTTP smoke check |
| Honest scope and non-claims copy | `src/lib/copy.ts`, scope banners, footer, export | UI and export renderers |
| Workspace isolation and protected writes | Not yet connected to a live database | Supabase/RLS phase remains pending |

