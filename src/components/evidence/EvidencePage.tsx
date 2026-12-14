"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { DemoBadge } from "@/components/ui/StatusChip";
import { Icon } from "@/components/ui/Icon";
import { DiffText } from "@/components/runs/DiffText";
import { AiDraftBlock } from "@/components/evidence/AiDraftBlock";
import { EvidenceDrawer } from "@/components/evidence/EvidenceDrawer";

type Pane = "old" | "new" | "affected";

function PaneTab({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return <button aria-selected={active} className={`evidence-tab ${active ? "evidence-tab-active" : ""}`} onClick={onClick} role="tab" type="button">{label}</button>;
}

export function EvidencePage({ alertId }: { alertId: string }) {
  const { alerts, changes, runs, versions, sources } = useWorkspace();
  const alert = alerts.find((candidate) => candidate.id === alertId);
  const change = changes.find((candidate) => candidate.id === alert?.changeId);
  const run = runs.find((candidate) => candidate.id === alert?.runId);
  const oldVersion = versions.find((version) => version.id === run?.oldVersionId);
  const newVersion = versions.find((version) => version.id === run?.newVersionId);
  const source = sources.find((candidate) => candidate.id === oldVersion?.sourceId);
  const [activePane, setActivePane] = useState<Pane>("old");
  const [drawer, setDrawer] = useState<{ title: string; page: number; text: string }>();

  const paneData = useMemo(() => ({
    old: { title: `${source?.title ?? "Earlier source"} · ${oldVersion?.declaredVersion ?? "old"}`, page: change?.oldPage ?? 1, text: change?.oldText ?? "Evidence is unavailable.", ranges: change?.oldHighlights ?? [] },
    new: { title: `${source?.title ?? "Later source"} · ${newVersion?.declaredVersion ?? "new"}`, page: change?.newPage ?? 1, text: change?.newText ?? "Evidence is unavailable.", ranges: change?.newHighlights ?? [] },
    affected: { title: alert?.materialTitle ?? "Affected material", page: alert?.passagePage ?? 1, text: alert?.passage ?? "Evidence is unavailable.", ranges: alert?.passageHighlights ?? [] },
  }), [alert, change, oldVersion, newVersion, source]);

  if (!alert || !change || !run) return <div className="page-container page-content"><h1>Alert not found</h1><Link className="text-link" href="/runs/run-demo-complete">Return to Inbox</Link></div>;
  const openDrawer = (pane: Pane) => setDrawer(paneData[pane]);

  return <div className="page-container page-content evidence-page"><div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span><Link href={`/runs/${run.id}`}>Inbox</Link><span>/</span><strong>Evidence</strong></div><div className="page-heading-row"><div><div className="title-with-badge"><h1>Evidence review</h1>{run.isDemo ? <DemoBadge /> : null}</div><p className="lead">Check the exact source wording and the material passage before recording a human decision.</p></div><Link className="button button-secondary" href={`/runs/${run.id}`}>Back to Inbox</Link></div><section aria-label="Alert summary" className="evidence-summary"><div><p className="section-kicker">Alert</p><h2>{change.categoryLabel}</h2><p>{alert.materialTitle} · {alert.materialOwner}</p></div><div className="evidence-summary-meta"><span className={`priority-badge priority-${change.priority}`}>{change.priority === "high" ? "High priority" : "Normal priority"}</span><span className={`confidence-badge confidence-${alert.confidenceBand}`}>{alert.confidenceBand === "strong" ? "Strong match" : alert.confidenceBand === "likely" ? "Likely match" : "Uncertain match"}</span><span className="review-state-badge">Unreviewed</span></div></section><div aria-label="Evidence panes" className="evidence-tabs" role="tablist"><PaneTab active={activePane === "old"} label="A · Old wording" onClick={() => setActivePane("old")} /><PaneTab active={activePane === "new"} label="B · New wording" onClick={() => setActivePane("new")} /><PaneTab active={activePane === "affected"} label="C · Potentially affected" onClick={() => setActivePane("affected")} /></div><div className="evidence-layout"><div className="evidence-panes"><EvidencePane label="A · Old wording" type="old" title={paneData.old.title} page={paneData.old.page} text={paneData.old.text} ranges={paneData.old.ranges} active={activePane === "old"} onView={() => openDrawer("old")} /><EvidencePane label="B · New wording" type="new" title={paneData.new.title} page={paneData.new.page} text={paneData.new.text} ranges={paneData.new.ranges} active={activePane === "new"} onView={() => openDrawer("new")} /><EvidencePane label="C · Potentially affected passage" type="affected" title={paneData.affected.title} page={paneData.affected.page} text={paneData.affected.text} ranges={paneData.affected.ranges} active={activePane === "affected"} onView={() => openDrawer("affected")} /></div><aside aria-label="Evidence interpretation" className="evidence-aside"><section className="match-box"><p className="section-kicker">Match reasons</p><h2>Why this passage is shown</h2><ul>{alert.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul><p className="ranking-note">Match score is a ranking aid, not the probability that a correction is needed.</p></section><AiDraftBlock onCitation={() => openDrawer("old")} status={alert.aiStatus} summary={alert.aiSummary} /><section className="decision-preview"><p className="section-kicker">Human review</p><h2>Decision required</h2><p>This alert is unreviewed. A reviewer will be able to record a decision and reason in the next step.</p><button className="button button-primary" disabled type="button">Record decision</button></section></aside></div>{drawer ? <EvidenceDrawer onClose={() => setDrawer(undefined)} page={drawer.page} text={drawer.text} title={drawer.title} /> : null}</div>;
}

function EvidencePane({ label, type, title, page, text, ranges, active, onView }: { label: string; type: Pane; title: string; page: number; text: string; ranges: Parameters<typeof DiffText>[0]["ranges"]; active: boolean; onView: () => void }) {
  return <section aria-label={label} className={`evidence-pane evidence-pane-${type} ${active ? "evidence-pane-active" : ""}`}><div className="evidence-pane-header"><div><p className="section-kicker">{label}</p><h2>{title}</h2></div><span className="page-chip">Page {page}</span></div><div className="evidence-quote"><DiffText ranges={ranges} text={text} /></div><div className="evidence-pane-actions"><button className="text-button" onClick={onView} type="button"><Icon name="search" size={15} />View original page</button><button className="text-button text-button-muted" disabled type="button" title="Original file access will be connected to private storage">Original file unavailable in demo</button></div></section>;
}

