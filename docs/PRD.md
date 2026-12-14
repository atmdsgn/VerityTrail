# VerityTrail Product Requirements Document

**Status:** Draft MVP specification  
**Last reviewed:** 2026-12-14  
**Product:** VerityTrail  
**Primary users:** Curators, reviewers, and workspace administrators

## 1. Product summary

VerityTrail is an evidence-first workspace for comparing selected versions of
source documents with materials uploaded by a team. It identifies changes that
may affect those materials, shows the exact supporting passages, lets a human
reviewer record an auditable decision, and produces a verifiable evidence pack.

VerityTrail supports human review. It does not decide which document is legally
authoritative, certify that information is current or complete, publish a
correction, or replace institutional judgment.

## 2. Problem

Teams responsible for public-facing materials often receive revised source
documents while their own flyers, handbooks, guides, and notices remain spread
across files and folders. They need to answer four questions reliably:

1. What changed between the two versions selected for comparison?
2. Which uploaded materials may still contain the earlier wording?
3. Can every finding be checked against the source documents?
4. What did a reviewer decide, and what evidence supported that decision?

Manual comparison is slow and difficult to audit. Unverifiable summaries,
implicit version ordering, and claims of completeness create additional risk.

## 3. Goals

### MVP goals

- Establish a secure, workspace-scoped place to register source documents and
  upload related materials.
- Compare two explicitly selected source versions asynchronously.
- Detect and display substantive insertions, deletions, and replacements.
- Find potentially affected passages only within the selected material snapshot.
- Anchor every displayed claim and export citation to stored document spans and
  page references.
- Give reviewers a durable, append-only decision workflow with safe handling of
  concurrent edits.
- Export a consistent evidence pack in HTML, print/PDF, CSV, and JSON formats.
- Remain useful when the worker or AI provider is unavailable through seeded
  demo data and deterministic, non-AI results.

### Success definition

The MVP is successful when an authorized curator can complete:

```text
sign in -> upload versions -> wait for extraction -> preflight a comparison
-> confirm earlier/later order -> run comparison -> inspect evidence
-> submit a review decision -> export a verifiable evidence pack
```

The release must also demonstrate workspace isolation, truthful partial and
empty states, evidence validation before export, append-only review history,
keyboard accessibility, and a usable seeded demo without a running AI worker.

## 4. Users and permissions

### Curator

Manages sources, versions, collections, and materials. Can create comparisons
and retry failed runs. A curator does not directly write pipeline output or
review decisions.

### Reviewer

Reads comparison results and evidence, submits review decisions, and can record
the reason for a decision. A reviewer cannot manage workspace administration.

### Administrator

Has curator and reviewer capabilities, manages workspace settings and members,
and can purge workspace data through the protected server capability.

All permissions must be enforced by database policies and protected RPCs. Hiding
an action in the UI is not sufficient authorization.

## 5. Product boundaries

### In scope

- Workspace authentication and role-based access.
- Source document metadata, provenance status, and version history.
- Private upload and extraction status tracking.
- Collections of related materials and material version history.
- Explicit old/new version selection and collection snapshots.
- Asynchronous comparison runs, progress, retries, and failure states.
- Deterministic diff results and affected-material alerts.
- Evidence inspection with page and span references.
- Optional, clearly labelled AI drafts.
- Human decisions, priority overrides, and review history.
- Evidence Pack export and export audit events.
- Demo fixtures for complete, partial, failed, empty, no-match, and AI
  unavailable states.

### Out of scope

VerityTrail is not:

- a legal authority or official notice publisher;
- a crawler or source URL fetcher;
- a public chatbot;
- an auto-correction or auto-publishing system;
- a completeness or currency guarantee;
- a voter-data system or political-targeting tool;
- a system that allows AI to set review state;
- a system that treats a no-match result as proof that all materials are current.

Source URLs are stored as references only and are never fetched by the product.

## 6. Core concepts

| Concept | Meaning |
|---|---|
| Source document | The document whose selected versions are compared. |
| Material | A document owned or maintained by the workspace and checked against source changes. |
| Collection | A context-specific set of materials used in a comparison. |
| Version | One uploaded file and its extracted text, pages, and status. |
| Span | An offset-addressed section of extracted text tied to a page and version. |
| Change | An insertion, deletion, or replacement between the selected source versions. |
| Alert | A link between a change and a potentially affected material passage. |
| Snapshot | The immutable list of included and excluded material versions captured at run creation. |
| Review decision | A human judgment: confirmed impact, dismissed, or needs more information. |
| Evidence Pack | A verified export containing run scope, citations, alerts, AI status, and review history. |

## 7. Primary workflow

### 7.1 Set up workspace inputs

1. A curator signs in and selects a workspace.
2. The curator creates a source with title, issuer, jurisdiction, election
   context, and an optional reference URL.
3. The curator creates a collection with jurisdiction and election context.
4. The curator adds materials with title, owner, language, context, and rights
   confirmation.

### 7.2 Upload and ingest versions

1. The browser validates file type, size, rights confirmation, and basic file
   integrity for user feedback.
2. The file is uploaded to private workspace-scoped storage using a content hash
   path; filenames are metadata only.
3. A protected registration RPC creates the version and ingestion job.
4. The worker verifies the hash, extracts pages and spans, and updates status.
5. The UI shows `pending`, `extracting`, `complete`, `incomplete`, `failed`, or
   `rejected`, including warnings and page coverage.

The worker is authoritative on file validity. The frontend never writes full
text, spans, changes, alerts, or extraction output.

### 7.3 Create a comparison

1. The curator selects an earlier source version, a later source version, and a
   collection.
2. The UI calls preflight validation and lists blockers with recovery guidance.
3. The curator explicitly confirms the earlier/later order.
4. The product builds an immutable collection snapshot, including exclusions
   and exclusion reasons.
5. The curator starts the run with an idempotency key and is taken to the run
   page.

The product must never infer document order from upload time. A comparison
cannot run for the same version, mismatched context, incomplete required
versions, or an empty eligible collection.

### 7.4 Inspect changes and alerts

The run page shows:

- selected old and new versions, with published, uploaded, and compared times
  labelled separately;
- collection scope and included-material count;
- progress and current stage for queued or running jobs;
- changes grouped by category, type, priority, and review state;
- old/new text with safe diff highlighting;
- affected-material passages, confidence bands, match reasons, and links to
  evidence;
- explicit loading, partial, failed, no-change, and no-match states.

The exact no-match message is: **No matches found in this collection**. It must
not be replaced with a claim that all materials are current.

### 7.5 Review evidence

The evidence screen presents three related panes:

- **Old wording:** the earlier source version;
- **New wording:** the later source version;
- **Potentially affected passage:** the matching material passage.

Each quote includes its document, version, page, and stored span reference. A
reviewer can open the relevant page in an evidence drawer or open/download the
original file through a short-lived signed URL.

AI content is visually and semantically separate from verified source text. It
is a draft only and cannot change review state.

The reviewer may choose:

- Confirmed impact
- Dismissed
- Needs more information

A reason of at least 10 non-whitespace characters is required. The reviewer may
also override priority with a required reason.

### 7.6 Export

The export page displays run scope, included and excluded materials, errors,
stage timings, pipeline metadata, model metadata, AI usage, and selected alerts.
The default selection is confirmed-impact alerts. The UI warns when unreviewed
alerts or a partial run are included.

Before any output is emitted, the server verifies every referenced span against
the stored version text. If one citation is unverifiable, the export fails with
`EVIDENCE_UNVERIFIABLE` and emits no partial output.

All export formats are rendered from one `EvidencePack` object so that HTML,
print/PDF, CSV, and JSON cannot disagree about the underlying evidence.

## 8. Functional requirements

### FR-01: Authentication and workspace isolation

- Require authentication for application data.
- Scope every application table and private storage object to a workspace.
- Enforce membership and role checks with RLS and protected server/RPC paths.
- Make cross-workspace identifiers behave as not found.
- Keep service-role credentials server/worker-only.

### FR-02: Source and version management

- Create source records with required title, issuer, jurisdiction, and election
  context.
- Store optional source URLs as non-fetched references.
- Record provenance as unverified, verified, or conflicting, including verifier
  and timestamp where applicable.
- Upload multiple labelled versions with published date, upload time, hash,
  filename, size, rights confirmation, extraction status, and warnings.
- Show page-level coverage as `ok`, `blank`, or `unreadable`.

### FR-03: Collections and materials

- Create collections with jurisdiction and election context.
- Add material title, owner, language, context, and version files.
- Show which materials will be included in the next run and why others are
  excluded.
- Soft-remove materials only when doing so will not alter a prior run snapshot.

### FR-04: Preflight and comparison creation

- Require explicit earlier/later selection and confirmation.
- Validate context, extraction readiness, collection eligibility, and distinct
  versions before enabling Compare.
- Persist an immutable collection snapshot at run creation.
- Make repeated submissions safe through idempotency keys.

### FR-05: Asynchronous run lifecycle

- Support queued, running, partial, complete, failed, and retry states.
- Display progress percentage, stage, errors, and recovery actions.
- Allow curator/admin retry for failed runs and alert-level AI retry where
  applicable.
- Never present a partial run as complete.

### FR-06: Change detection and prioritization

- Display insertion, deletion, and replacement changes.
- Show before/after wording, highlights, type, categories, flags, priority,
  and candidate alert count.
- Preserve Unicode-safe offsets and handle overlapping ranges safely.
- Use text labels and legends so meaning is not conveyed by color alone.

### FR-07: Affected-material matching

- Search only the material versions in the run snapshot.
- Link each alert to one change and one material passage.
- Display score as a ranking aid, not as probability that a correction is
  needed.
- Show strong, likely, and uncertain confidence bands and match reasons.
- Support filters for priority, category, review state, confidence, and whether
  matches exist.

### FR-08: Evidence inspection

- Resolve each displayed citation to the correct stored span and version.
- Show exact old wording, new wording, and affected passage with page numbers.
- Provide page-context viewing and original-file access through short-lived
  signed URLs.
- Skip invalid highlight ranges safely and keep the underlying evidence visible.

### FR-09: AI drafts

- Keep AI disabled by default until retention and provider terms are documented.
- Label successful output exactly **AI draft - review required** in plain-text
  contexts, using the product's canonical em-dash copy in the UI.
- Show cited spans, rationale, and uncertainty only when validated.
- Render explicit unavailable, disabled, capped, rejected, and not-run states.
- Preserve deterministic diff, priority, and lexical matches when AI is absent.
- Never allow AI output to set review state or priority override state.

### FR-10: Human review and concurrency

- Submit decisions through a protected mutation with expected revision.
- Store review decisions append-only with reviewer, state, reason, timestamp,
  and revision.
- Return a conflict when the alert changed after it was opened.
- Preserve a user's typed reason during conflict recovery and require explicit
  re-submission against the newer revision.
- Ensure decisions never carry into a new comparison run.

### FR-11: Evidence Pack export

- Support HTML, print/PDF, CSV, and JSON.
- Include run scope, version metadata, collection snapshot, old/new wording,
  affected passage, page references, match metadata, AI status, review state,
  reason, reviewer, and decision timestamp.
- Limit selections and apply session/RLS checks on the export route.
- Escape HTML, neutralize spreadsheet formulas, validate JSON against a schema,
  and emit safe no-store response headers.
- Record format, selected alerts, content hash, user, and timestamp in an audit
  event.

### FR-12: Workspace lifecycle

- Provide an admin-only purge capability for database rows, storage objects,
  derived caches, and audit-safe cleanup.
- Show the workspace retention setting and avoid implying indefinite storage.
- Keep demo data clearly badged in the UI and exports.

## 9. Required product copy and non-claims

The following copy is canonical and should be maintained in one application
module:

- **Potentially affected**
- **AI draft — review required**
- **Compared selected versions**
- **No matches found in this collection**
- **This comparison only covers the materials you uploaded**
- **AI summary unavailable**
- **What this tool does not claim**
- **Demo data**
- **No substantive changes found between the selected versions**

The non-claims panel must state:

> This tool compares the document versions you selected and searches only the
> materials you uploaded. It does not determine which document is legally
> authoritative, does not certify that any information is current or complete,
> does not publish or correct anything, and its AI drafts are suggestions for a
> human reviewer, not findings.

Do not use phrases such as “the latest official version” or “all materials are
current.”

## 10. Screens and navigation

| Route | Purpose |
|---|---|
| `/` | Overview: workspace context, counts, latest runs, coverage, retention, and non-claims. |
| `/sources` | Source list and create-source flow. |
| `/sources/[id]` | Source details, version uploads, statuses, warnings, and pair picker. |
| `/collections` | Collection list and create-collection flow. |
| `/collections/[id]` | Material management and inclusion/exclusion preview. |
| `/runs/[runId]` | Comparison status, change groups, filters, and inbox alerts. |
| `/alerts/[alertId]` | Three-pane evidence view, AI draft, decisions, and history. |
| `/runs/[runId]/export` | Run details, selection, warnings, and Evidence Pack export. |

The authenticated shell includes Overview, Sources, Collection, Inbox, and
Export navigation, a demo-data banner where relevant, a skip link, responsive
navigation, and a non-claims footer.

## 11. Non-functional requirements

### Security and privacy

- RLS must protect every application table; anonymous reads and writes are
  denied.
- Browser clients cannot write pipeline output, review fields, or full text.
- Private storage uses workspace-scoped paths and signed URLs valid for no more
  than 60 seconds.
- Validate inputs on the server even when client-side validation exists.
- Do not log document contents, secrets, or service-role credentials.
- Use request/job/run IDs in structured logs.
- Apply rate limits, security headers, safe content disposition, `no-store`, and
  `nosniff` to protected routes.

### Accessibility

- Support keyboard-only completion of the primary workflow.
- Provide visible focus states, accessible names, focus return for dialogs and
  drawers, and live announcements for run progress.
- Do not rely on color alone for status, priority, diff meaning, or AI state.
- Support reduced motion, high contrast/forced colors, and responsive layouts.
- Use the correct language attribute for non-English material text.

### Reliability and correctness

- Jobs are idempotent, lease-based, retryable, and observable.
- Comparison snapshots are immutable and historical results remain reproducible.
- Offset and span verification must protect all evidence displays and exports.
- The deterministic path must work with AI disabled or unavailable.
- All export formats derive from the same validated data structure.

### Proposed MVP limits

These defaults come from the implementation guide and remain configurable:

- Maximum upload size: 10 MB.
- Maximum extracted pages per version: 20.
- Maximum source pairs: 10.
- Maximum materials: 30.
- Export selection limit: 50 alerts per request.

## 12. Acceptance criteria

- **AC-01 Authentication:** An unauthenticated user cannot access workspace
  data; a member can access only their workspace.
- **AC-02 Upload:** A curator can register a source/material version and see
  queued, extracting, ready, incomplete, failed, or rejected status with
  warnings and page coverage.
- **AC-03 Comparison:** Compare remains disabled until preflight passes and the
  user confirms earlier/later order; the created run retains its collection
  snapshot after later uploads or removals.
- **AC-04 Conflict safety:** Two reviewers submitting against the same revision
  produce one success and one revision conflict; no decision is silently lost.
- **AC-05 Evidence integrity:** Every alert citation resolves to the stored
  span/page/version, and an unverifiable citation prevents export.
- **AC-06 Honest states:** No-change, no-match, partial, failed, AI-unavailable,
  and demo states are explicit and never presented as complete or authoritative.
- **AC-07 Export consistency:** HTML, print/PDF, CSV, and JSON contain the same
  underlying Evidence Pack fields and pass escaping/schema/security checks.
- **AC-08 Accessibility:** All MVP screens pass keyboard walkthrough and
  automated accessibility checks for focus, names, contrast, and live regions.

## 13. Delivery plan

1. Foundation, schema, RLS, protected RPCs, generated types, and worker contract.
2. Authentication, tenancy, sources, collections, and role-aware shell.
3. Seeded demo data and admin purge.
4. Upload, ingestion status, and page coverage.
5. Preflight, immutable snapshots, comparison run shell, and polling.
6. Diff results, inbox filters, affected-material alerts, and honest states.
7. Evidence view, original-file access, and AI state handling.
8. Review decisions, priority overrides, conflicts, and history.
9. Evidence Pack export, run details, hardening, accessibility, and worker
   integration.

The worker integration is intentionally separate from the web application. The
shared contract is the Supabase schema, status values, row shapes, and jobs
table. The seeded demo must remain available as a fallback.

## 14. Current implementation status

The checked-in repository is a Next.js starter, not the implemented MVP:

- `/` currently renders a placeholder “Coming soon” card.
- Metadata and a small global stylesheet exist.
- Authentication, Supabase, storage, worker jobs, comparison screens, evidence
  views, review mutations, exports, tests, and CI are not yet implemented.

This PRD describes the target product. The implementation guide and
`architecture.md` define the technical delivery contract; neither should be
read as evidence that the listed product features already exist.

## 15. Open decisions

- Which permission-cleared real document family replaces the demo fixture?
- Which worker host and model provider will be used, and what spend cap applies?
- What retention period will the workspace enforce? The current proposal is 30
  days.
- What provider retention terms must be documented before AI is enabled?
- Which deployment, monitoring, and uptime commitments are required for the
  worker?

## 16. References

- [Frontend and Supabase Implementation Guide](VerityTrail_Frontend_Implementation_Guide.md)
- [Architecture](../architecture.md)
- [Implementation Plan](../plan.md)
- [Design System](VerityTrail_Design_System.md)
- [Project README](../README.md)
