import type { ComparisonAlert, ReviewHistoryEntry, ReviewState } from "@/lib/domain";

export type DecisionState = Exclude<ReviewState, "unreviewed">;

export type DecisionResult =
  | { ok: true; alert: ComparisonAlert }
  | { ok: false; code: "REVISION_CONFLICT"; current: ComparisonAlert }
  | { ok: false; code: "INVALID_REASON" };

export function applyDecision(
  alert: ComparisonAlert,
  state: DecisionState,
  reason: string,
  expectedRevision: number,
  reviewer: string,
  at: string,
): DecisionResult {
  if (reason.trim().length < 10) return { ok: false, code: "INVALID_REASON" };
  if (expectedRevision !== alert.reviewRevision) return { ok: false, code: "REVISION_CONFLICT", current: alert };

  const revision = alert.reviewRevision + 1;
  const entry: ReviewHistoryEntry = { state, reason: reason.trim(), reviewer, at, revision };
  return {
    ok: true,
    alert: {
      ...alert,
      reviewState: state,
      reviewRevision: revision,
      reviewReason: entry.reason,
      reviewer,
      decidedAt: at,
      history: [entry, ...alert.history],
    },
  };
}

