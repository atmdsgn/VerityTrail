"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { COPY } from "@/lib/copy";
import type { ComparisonAlert, ComparisonChange, ComparisonRun, ReviewState } from "@/lib/domain";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { DemoBadge, StatusChip } from "@/components/ui/StatusChip";
import { Icon } from "@/components/ui/Icon";
import { DiffText } from "@/components/runs/DiffText";

type FilterValue = "all" | "high" | "normal";
type ReviewFilter = "all" | ReviewState;
type ConfidenceFilter = "all" | "strong" | "likely" | "uncertain";

function changeTypeLabel(type: ComparisonChange["type"]) {
  if (type === "added") return "Added in newer version";
  if (type === "removed") return "Removed in newer version";
  return "Changed";
}

function AlertRow({ alert }: { alert: ComparisonAlert }) {
  return (
    <div className="alert-row">
      <div className="alert-row-copy"><strong>{alert.materialTitle}</strong><span>{alert.materialOwner}</span><p className="evidence-snippet">{alert.passage}</p></div>
      <div className="alert-row-meta"><span className={`confidence-badge confidence-${alert.confidenceBand}`}>{alert.confidenceBand === "strong" ? "Strong match" : alert.confidenceBand === "likely" ? "Likely match" : "Uncertain match"}</span><span className="potential-label"><Icon name="search" size={14} />{COPY.POTENTIALLY_AFFECTED}</span><Link className="text-link" href={`/alerts/${alert.id}`}>View evidence</Link></div>
    </div>
  );
}

function StatusPanel({ run }: { run: ComparisonRun }) {
  if (run.status === "queued" || run.status === "running") {
    return <section aria-live="polite" className="run-status-panel status-panel-info"><div className="status-panel-heading"><StatusChip status={run.status} /><strong>{run.status === "queued" ? "Comparison is queued" : "Comparison is running"}</strong><span>{run.progressPct}%</span></div><div aria-label={`${run.progressPct}% complete`} aria-valuemax={100} aria-valuemin={0} aria-valuenow={run.progressPct} className="progress-track" role="progressbar"><span style={{ width: `${run.progressPct}%` }} /></div><p>{run.stage ? `Current stage: ${run.stage}.` : "The worker will begin shortly."} Progress is shown as work completes.</p></section>;
  }
  if (run.status === "partial") return <section aria-live="polite" className="run-status-panel status-panel-warning"><div className="status-panel-heading"><StatusChip status="partial" /><strong>This comparison is partial</strong></div><p>{run.errors.join(" ") || "Some per-change work did not finish."} Review the available evidence and retry the run when ready.</p><button className="button button-secondary" type="button"><Icon name="refresh" size={16} />Retry run</button></section>;
  if (run.status === "failed") return <section aria-live="polite" className="run-status-panel status-panel-danger"><div className="status-panel-heading"><StatusChip status="failed" /><strong>Comparison failed</strong></div><p>{run.errors.join(" ") || "The comparison stopped before results were produced."} No evidence is available from this run.</p><button className="button button-secondary" type="button"><Icon name="refresh" size={16} />Retry run</button></section>;
  return <section aria-live="polite" className="run-status-panel status-panel-neutral"><div className="status-panel-heading"><StatusChip status="complete" /><strong>Comparison complete</strong><span>{run.progressPct}%</span></div><p>Deterministic changes and affected-material candidates are ready for human review.</p></section>;
}

function ScopeBanner({ run }: { run: ComparisonRun }) {
  const { versions, collections } = useWorkspace();
  const oldVersion = versions.find((version) => version.id === run.oldVersionId);
  const newVersion = versions.find((version) => version.id === run.newVersionId);
  const collection = collections.find((candidate) => candidate.id === run.collectionId);
  const included = run.collectionSnapshot.filter((item) => item.included).length;
  return <section aria-label="Comparison scope" className="scope-banner"><div className="scope-banner-heading"><div><p className="section-kicker">Comparison scope</p><h2>{oldVersion?.declaredVersion ?? "Unknown"} <span aria-hidden="true">→</span> {newVersion?.declaredVersion ?? "Unknown"}</h2></div>{run.isDemo ? <DemoBadge /> : null}</div><div className="scope-facts"><div><span>Earlier version</span><strong>{oldVersion?.declaredVersion ?? "Not available"}</strong><small>Published {oldVersion?.publishedAt ?? "not provided"}</small><small>Uploaded {oldVersion ? new Date(oldVersion.uploadedAt).toLocaleString("en-NG") : "not available"}</small></div><div><span>Later version</span><strong>{newVersion?.declaredVersion ?? "Not available"}</strong><small>Published {newVersion?.publishedAt ?? "not provided"}</small><small>Uploaded {newVersion ? new Date(newVersion.uploadedAt).toLocaleString("en-NG") : "not available"}</small></div><div><span>Collection</span><strong>{collection?.name ?? "Not available"}</strong><small>{included} material versions included</small><small>Compared {run.comparedAt ? new Date(run.comparedAt).toLocaleString("en-NG") : "not yet"}</small></div></div><p className="scope-note"><Icon name="info" size={16} />{COPY.COMPARED_SELECTED}. {COPY.COVERAGE_STATEMENT}.</p></section>;
}

export function InboxPage({ runId }: { runId: string }) {
  const { runs, changes, alerts } = useWorkspace();
  const run = runs.find((candidate) => candidate.id === runId);
  const [priority, setPriority] = useState<FilterValue>("all");
  const [review, setReview] = useState<ReviewFilter>("all");
  const [confidence, setConfidence] = useState<ConfidenceFilter>("all");
  const [matches, setMatches] = useState("all");
  const [expanded, setExpanded] = useState<string[]>([]);

  const runChanges = useMemo(() => changes.filter((change) => change.runId === runId), [changes, runId]);
  const runAlerts = useMemo(() => alerts.filter((alert) => alert.runId === runId), [alerts, runId]);
  const visibleChanges = useMemo(() => runChanges.filter((change) => {
    const changeAlerts = runAlerts.filter((alert) => alert.changeId === change.id);
    const priorityMatches = priority === "all" || change.priority === priority;
    const reviewMatches = review === "all" || changeAlerts.some((alert) => alert.reviewState === review);
    const confidenceMatches = confidence === "all" || changeAlerts.some((alert) => alert.confidenceBand === confidence);
    const matchFilter = matches === "all" || (matches === "with" ? changeAlerts.length > 0 : changeAlerts.length === 0);
    return priorityMatches && reviewMatches && confidenceMatches && matchFilter;
  }), [runChanges, runAlerts, priority, review, confidence, matches]);

  if (!run) return <div className="page-container page-content"><h1>Run not found</h1><Link className="text-link" href="/">Return to overview</Link></div>;
  const toggleExpanded = (id: string) => setExpanded((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);

  return <div className="page-container page-content wide-page"><div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span><strong>Inbox</strong></div><div className="page-heading-row"><div><div className="title-with-badge"><h1>Comparison inbox</h1>{run.isDemo ? <DemoBadge /> : null}</div><p className="lead">Inspect each deterministic change and the material passages it may affect.</p></div><Link className="button button-secondary" href={`/runs/${run.id}/export`}>View export</Link></div><ScopeBanner run={run} /><StatusPanel run={run} />{run.status === "complete" || run.status === "partial" ? <><section aria-labelledby="filters-title" className="filter-bar"><div><p className="section-kicker" id="filters-title">Filter results</p><div className="filter-controls"><label>Priority<select value={priority} onChange={(event) => setPriority(event.target.value as FilterValue)}><option value="all">All priorities</option><option value="high">High</option><option value="normal">Normal</option></select></label><label>Review state<select value={review} onChange={(event) => setReview(event.target.value as ReviewFilter)}><option value="all">All review states</option><option value="unreviewed">Unreviewed</option><option value="confirmed_impact">Confirmed impact</option><option value="dismissed">Dismissed</option><option value="needs_information">Needs more information</option></select></label><label>Confidence<select value={confidence} onChange={(event) => setConfidence(event.target.value as ConfidenceFilter)}><option value="all">All confidence bands</option><option value="strong">Strong</option><option value="likely">Likely</option><option value="uncertain">Uncertain</option></select></label><label>Matches<select value={matches} onChange={(event) => setMatches(event.target.value)}><option value="all">All changes</option><option value="with">With matches</option><option value="without">Without matches</option></select></label></div></div><span className="filter-count">{visibleChanges.length} change{visibleChanges.length === 1 ? "" : "s"}</span></section>{runChanges.length === 0 ? <section className="empty-state"><Icon name="search" size={28} /><h2>{COPY.NO_CHANGES}</h2><p>This run did not produce a substantive difference between the selected versions.</p></section> : visibleChanges.length === 0 ? <section className="empty-state"><Icon name="search" size={28} /><h2>No changes match these filters</h2><p>Try widening the filters. A filtered view is not a completeness claim.</p></section> : <section aria-labelledby="changes-title" className="change-list"><h2 className="sr-only" id="changes-title">Changes and affected materials</h2>{visibleChanges.map((change) => { const changeAlerts = runAlerts.filter((alert) => alert.changeId === change.id); const isExpanded = expanded.includes(change.id); return <article className="change-card" key={change.id}><button aria-expanded={isExpanded} className="change-card-toggle" onClick={() => toggleExpanded(change.id)} type="button"><span className="change-card-summary"><span className={`priority-badge priority-${change.priority}`}>{change.priority === "high" ? "High priority" : "Normal priority"}</span><span className="category-label">{change.categoryLabel}</span><strong>{changeTypeLabel(change.type)}</strong></span><span className="change-card-meta"><span>{changeAlerts.length} {changeAlerts.length === 1 ? "candidate" : "candidates"}</span><Icon name="chevron-down" size={18} /></span></button><div className="flag-list">{change.flags.map((flag) => <span className="flag-chip" key={flag}>{flag.replaceAll("_", " ")}</span>)}</div><div className="change-wording"><div><span className="wording-label wording-old">Old wording · page {change.oldPage}</span><p><DiffText ranges={change.oldHighlights} text={change.oldText} /></p></div><div><span className="wording-label wording-new">New wording · page {change.newPage}</span><p><DiffText ranges={change.newHighlights} text={change.newText} /></p></div></div>{isExpanded ? <div className="alert-list">{changeAlerts.length ? changeAlerts.map((alert) => <AlertRow alert={alert} key={alert.id} />) : <p className="no-match-note">{COPY.NO_MATCHES}. This run included {run.collectionSnapshot.filter((item) => item.included).length} material versions; no-match does not mean every material is current.</p>}</div> : null}</article>; })}</section>}</> : null}</div>;
}

