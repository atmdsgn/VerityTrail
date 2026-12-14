import type { ComparisonAlert, ComparisonRun, WorkspaceData } from "@/lib/domain";

export type EvidencePackAlert = {
  alert_id: string;
  change_id: string;
  priority: string;
  category: string;
  flags: string[];
  old_wording: { page: number; text: string; highlights: Array<{ start: number; end: number }> };
  new_wording: { page: number; text: string; highlights: Array<{ start: number; end: number }> };
  affected_passage: { material_title: string; material_owner: string; page: number; text: string; quote: string; highlights: Array<{ start: number; end: number }> };
  match: { confidence_band: string; score: number; reasons: string[] };
  ai_draft: { label: string; status: string; summary?: string };
  review: { state: string; reason?: string; reviewer?: string; decided_at?: string; revision: number; history: Array<{ state: string; reason: string; reviewer: string; at: string; revision: number }> };
};

export type EvidencePack = {
  schema_version: "1";
  product: "VerityTrail";
  pack_id: string;
  generated_at: string;
  generated_by: { user_id: string; name: string };
  coverage_statement: string;
  not_claimed: string;
  run: {
    run_id: string;
    status: ComparisonRun["status"];
    compared_at?: string;
    pipeline_version: string;
    old_version: { version_id: string; title: string; declared_version: string; published_at?: string; uploaded_at: string; sha256: string; is_demo: boolean };
    new_version: { version_id: string; title: string; declared_version: string; published_at?: string; uploaded_at: string; sha256: string; is_demo: boolean };
    collection: { name: string; materials_included: string[]; materials_excluded: Array<{ title: string; reason?: string }> };
  };
  alerts: EvidencePackAlert[];
};

export class EvidenceUnverifiableError extends Error {
  constructor() { super("EVIDENCE_UNVERIFIABLE"); this.name = "EvidenceUnverifiableError"; }
}

export function csvSafe(value: unknown): string {
  let text = value == null ? "" : String(value);
  if (/^[\s]*[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);
}

function verifyRanges(text: string, ranges: Array<{ start: number; end: number }>) {
  if (ranges.some((range) => range.start < 0 || range.start >= range.end || range.end > text.length)) throw new EvidenceUnverifiableError();
}

function shortHighlights(ranges: Array<{ start: number; end: number }>) { return ranges.map(({ start, end }) => ({ start, end })); }

export function buildEvidencePack(data: WorkspaceData, runId: string, selectedAlertIds?: string[]): EvidencePack {
  const run = data.runs.find((candidate) => candidate.id === runId);
  if (!run) throw new Error("NOT_FOUND");
  const oldVersion = data.versions.find((version) => version.id === run.oldVersionId);
  const newVersion = data.versions.find((version) => version.id === run.newVersionId);
  const collection = data.collections.find((candidate) => candidate.id === run.collectionId);
  const source = data.sources.find((candidate) => candidate.id === oldVersion?.sourceId);
  if (!oldVersion || !newVersion || !collection || !source) throw new Error("NOT_FOUND");

  const selected = selectedAlertIds?.length ? data.alerts.filter((alert) => selectedAlertIds.includes(alert.id) && alert.runId === runId) : data.alerts.filter((alert) => alert.runId === runId);
  const alerts = selected.map((alert: ComparisonAlert): EvidencePackAlert => {
    const change = data.changes.find((candidate) => candidate.id === alert.changeId);
    if (!change) throw new EvidenceUnverifiableError();
    verifyRanges(change.oldText, change.oldHighlights);
    verifyRanges(change.newText, change.newHighlights);
    verifyRanges(alert.passage, alert.passageHighlights);
    return {
      alert_id: alert.id,
      change_id: change.id,
      priority: change.priority,
      category: change.categoryLabel,
      flags: change.flags,
      old_wording: { page: change.oldPage, text: change.oldText, highlights: shortHighlights(change.oldHighlights) },
      new_wording: { page: change.newPage, text: change.newText, highlights: shortHighlights(change.newHighlights) },
      affected_passage: { material_title: alert.materialTitle, material_owner: alert.materialOwner, page: alert.passagePage, text: alert.passage, quote: alert.passage, highlights: shortHighlights(alert.passageHighlights) },
      match: { confidence_band: alert.confidenceBand, score: alert.score, reasons: alert.reasons },
      ai_draft: alert.aiStatus === "ok" ? { label: "AI draft — review required", status: alert.aiStatus, summary: alert.aiSummary } : { label: "AI summary unavailable", status: alert.aiStatus },
      review: { state: alert.reviewState, reason: alert.reviewReason, reviewer: alert.reviewer, decided_at: alert.decidedAt, revision: alert.reviewRevision, history: alert.history },
    };
  });

  return {
    schema_version: "1",
    product: "VerityTrail",
    pack_id: `pack-${run.id}`,
    generated_at: new Date().toISOString(),
    generated_by: { user_id: data.currentUser.id, name: data.currentUser.name },
    coverage_statement: "This comparison only covers the materials you uploaded",
    not_claimed: "This tool compares the document versions you selected and searches only the materials you uploaded. It does not determine which document is legally authoritative, does not certify that any information is current or complete, does not publish or correct anything, and its AI drafts are suggestions for a human reviewer, not findings.",
    run: {
      run_id: run.id,
      status: run.status,
      compared_at: run.comparedAt,
      pipeline_version: "demo-seed-1",
      old_version: { version_id: oldVersion.id, title: source.title, declared_version: oldVersion.declaredVersion, published_at: oldVersion.publishedAt, uploaded_at: oldVersion.uploadedAt, sha256: oldVersion.sha256, is_demo: oldVersion.isDemo },
      new_version: { version_id: newVersion.id, title: source.title, declared_version: newVersion.declaredVersion, published_at: newVersion.publishedAt, uploaded_at: newVersion.uploadedAt, sha256: newVersion.sha256, is_demo: newVersion.isDemo },
      collection: { name: collection.name, materials_included: run.collectionSnapshot.filter((item) => item.included).map((item) => item.title), materials_excluded: run.collectionSnapshot.filter((item) => !item.included).map((item) => ({ title: item.title, reason: item.exclusionReason })) },
    },
    alerts,
  };
}

const CSV_HEADERS = ["alert_id", "change_id", "priority", "category", "flags", "old_page", "old_wording", "new_page", "new_wording", "material_title", "material_owner", "material_page", "affected_passage_quote", "match_confidence", "ai_draft_label", "ai_draft_summary", "review_state", "review_reason", "reviewer", "decided_at", "run_id", "old_version_sha256", "new_version_sha256", "coverage_statement"];

export function renderCsv(pack: EvidencePack) {
  const rows = pack.alerts.map((alert) => [alert.alert_id, alert.change_id, alert.priority, alert.category, alert.flags.join("; "), alert.old_wording.page, alert.old_wording.text, alert.new_wording.page, alert.new_wording.text, alert.affected_passage.material_title, alert.affected_passage.material_owner, alert.affected_passage.page, alert.affected_passage.quote, alert.match.confidence_band, alert.ai_draft.label, alert.ai_draft.summary ?? "", alert.review.state, alert.review.reason ?? "", alert.review.reviewer ?? "", alert.review.decided_at ?? "", pack.run.run_id, pack.run.old_version.sha256, pack.run.new_version.sha256, pack.coverage_statement]);
  return `\uFEFF${[CSV_HEADERS, ...rows].map((row) => row.map(csvSafe).join(",")).join("\r\n")}\r\n`;
}

export function renderHtml(pack: EvidencePack) {
  const alertCards = pack.alerts.map((alert) => `<article><h2>${escapeHtml(alert.category)} · ${escapeHtml(alert.priority)}</h2><p><strong>Old wording · page ${alert.old_wording.page}</strong></p><blockquote>${escapeHtml(alert.old_wording.text)}</blockquote><p><strong>New wording · page ${alert.new_wording.page}</strong></p><blockquote>${escapeHtml(alert.new_wording.text)}</blockquote><p><strong>Potentially affected · ${escapeHtml(alert.affected_passage.material_title)}</strong></p><blockquote>${escapeHtml(alert.affected_passage.quote)}</blockquote><p>${escapeHtml(alert.ai_draft.label)}${alert.ai_draft.summary ? `: ${escapeHtml(alert.ai_draft.summary)}` : ""}</p><p>Review: ${escapeHtml(alert.review.state)}${alert.review.reason ? ` — ${escapeHtml(alert.review.reason)}` : ""}</p><code>${escapeHtml(alert.alert_id)}</code></article>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>VerityTrail — Material Owner Evidence Pack</title><style>body{font:16px system-ui,sans-serif;color:#111827;max-width:900px;margin:32px auto;padding:0 20px}h1{font-size:28px}article{border:1px solid #cbd5e1;border-radius:10px;padding:20px;margin:20px 0;break-inside:avoid}blockquote{font:17px Georgia,serif;line-height:1.6;background:#f8fafc;padding:12px;margin:8px 0 16px}small,code{color:#475569}footer{border-top:1px solid #cbd5e1;margin-top:32px;padding-top:16px}@media print{body{margin:0}article{page-break-inside:avoid}}</style></head><body><h1>VerityTrail — Material Owner Evidence Pack</h1><p>${escapeHtml(pack.coverage_statement)}</p><p>Compared selected versions · Run ${escapeHtml(pack.run.run_id)}</p><p>Generated ${escapeHtml(pack.generated_at)} by ${escapeHtml(pack.generated_by.name)}</p>${alertCards}<footer><strong>What this tool does not claim</strong><p>${escapeHtml(pack.not_claimed)}</p></footer></body></html>`;
}

