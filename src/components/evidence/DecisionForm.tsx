"use client";

import { useEffect, useState } from "react";
import type { ComparisonAlert } from "@/lib/domain";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { type DecisionState } from "@/lib/reviews";
import { Icon } from "@/components/ui/Icon";

const DECISIONS: Array<{ value: DecisionState; label: string; help: string }> = [
  { value: "confirmed_impact", label: "Confirmed impact", help: "The material may need to be updated or checked." },
  { value: "dismissed", label: "Dismissed", help: "The change does not affect this material." },
  { value: "needs_information", label: "Needs more information", help: "Keep this alert open while evidence is gathered." },
];

export function DecisionForm({ alert }: { alert: ComparisonAlert }) {
  const { submitDecision } = useWorkspace();
  const [state, setState] = useState<DecisionState>(alert.reviewState === "unreviewed" ? "confirmed_impact" : alert.reviewState);
  const [reason, setReason] = useState(alert.reviewReason ?? "");
  const [expectedRevision, setExpectedRevision] = useState(alert.reviewRevision);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [conflict, setConflict] = useState<ComparisonAlert>();

  useEffect(() => {
    setExpectedRevision(alert.reviewRevision);
    if (alert.reviewState !== "unreviewed") setState(alert.reviewState);
  }, [alert.reviewRevision, alert.reviewState]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reason.trim().length < 10) {
      setError("Add at least 10 characters explaining this decision.");
      setNotice("");
      return;
    }
    const result = submitDecision(alert.id, state, reason, expectedRevision);
    if (!result.ok && result.code === "REVISION_CONFLICT") {
      setConflict(result.current);
      setError("");
      setNotice("");
      return;
    }
    if (!result.ok) {
      setError("Add at least 10 characters explaining this decision.");
      return;
    }
    setExpectedRevision(result.alert.reviewRevision);
    setError("");
    setNotice("Decision saved to the review history.");
  }

  return <section aria-labelledby="decision-form-title" className="decision-form"><div className="section-heading"><div><p className="section-kicker">Human review</p><h2 id="decision-form-title">Record a decision</h2></div><span className="revision-label">Revision {alert.reviewRevision}</span></div><form onSubmit={submit} noValidate><fieldset><legend className="sr-only">Decision</legend><div className="decision-options">{DECISIONS.map((option) => <label className={`decision-option ${state === option.value ? "decision-option-active" : ""}`} key={option.value}><input checked={state === option.value} name="decision" onChange={() => setState(option.value)} type="radio" value={option.value} /><span><strong>{option.label}</strong><small>{option.help}</small></span></label>)}</div></fieldset><label className="field decision-reason">Reason<textarea aria-describedby="decision-reason-help" minLength={10} onChange={(event) => { setReason(event.target.value); setError(""); }} value={reason} /><span className="field-hint" id="decision-reason-help">Required. Keep the evidence-based reason in the audit history.</span></label>{error ? <p className="form-error" role="alert"><Icon name="alert" size={15} />{error}</p> : null}{notice ? <p className="form-success" role="status"><Icon name="check" size={15} />{notice}</p> : null}<div className="form-actions"><button className="button button-primary" type="submit">Save decision</button></div></form>{conflict ? <ConflictDialog current={conflict} onCancel={() => setConflict(undefined)} onReviewLatest={() => { setExpectedRevision(conflict.reviewRevision); setConflict(undefined); setNotice("Latest revision loaded. Your reason is still here; submit again when ready."); }} /> : null}</section>;
}

function ConflictDialog({ current, onCancel, onReviewLatest }: { current: ComparisonAlert; onCancel: () => void; onReviewLatest: () => void }) {
  return <div className="conflict-dialog-wrap"><div aria-hidden="true" className="conflict-scrim" /><section aria-labelledby="conflict-title" aria-modal="true" className="conflict-dialog" role="alertdialog"><div className="conflict-icon"><Icon name="alert" size={20} /></div><h2 id="conflict-title">This alert changed since you opened it.</h2><p>The current review is <strong>{current.reviewState.replaceAll("_", " ")}</strong> at revision {current.reviewRevision}. Your typed reason has been kept.</p><div className="conflict-actions"><button className="button button-secondary" onClick={onCancel} type="button">Cancel</button><button className="button button-primary" onClick={onReviewLatest} type="button">Review latest and re-submit</button></div></section></div>;
}

export function DecisionHistory({ alert }: { alert: ComparisonAlert }) {
  if (alert.history.length === 0) return <section className="history-panel"><p className="section-kicker">Review history</p><h2>No decisions recorded</h2><p className="muted-copy">The audit trail will appear here after a reviewer saves a decision.</p></section>;
  return <section aria-labelledby="history-title" className="history-panel"><p className="section-kicker">Review history</p><h2 id="history-title">Decision history</h2><div className="history-list">{alert.history.map((entry) => <div className="history-entry" key={entry.revision}><div className="history-entry-heading"><strong>{entry.state.replaceAll("_", " ")}</strong><span>Revision {entry.revision}</span></div><p>{entry.reason}</p><small>{entry.reviewer} · {new Date(entry.at).toLocaleString("en-NG")}</small></div>)}</div></section>;
}

