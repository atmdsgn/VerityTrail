import Link from "next/link";
import { DEMO_OVERVIEW } from "@/lib/demo-data";
import { COPY } from "@/lib/copy";
import { Icon } from "@/components/ui/Icon";
import { DemoBadge, StatusChip } from "@/components/ui/StatusChip";
import { NotClaimedPanel } from "@/components/ui/NotClaimedPanel";

export function OverviewPage() {
  return (
    <div className="page-container page-content">
      <div className="page-header"><div className="breadcrumbs"><span>Workspace</span><span aria-hidden="true">/</span><strong>Overview</strong></div><div className="page-heading-row"><div><div className="title-with-badge"><h1>Overview</h1><DemoBadge /></div><p className="lead">A clear trail from source changes to the materials that may need a human review.</p></div><Link className="button button-primary" href="/sources"><Icon name="file" size={18} /><span>Manage sources</span></Link></div></div>

      <section aria-labelledby="workspace-context-title" className="context-banner"><div className="context-icon"><Icon name="spark" size={20} /></div><div><p className="section-kicker">Workspace context</p><h2 id="workspace-context-title">{DEMO_OVERVIEW.context}</h2><p>{DEMO_OVERVIEW.workspace}</p></div><span className="context-retention">{DEMO_OVERVIEW.retention}</span></section>

      <section aria-label="Workspace summary" className="stats-grid"><Link className="stat-card stat-card-accent" href="/sources"><span className="stat-label">Source pair</span><strong className="stat-value">{DEMO_OVERVIEW.sourcePairs}</strong><span className="stat-detail">{DEMO_OVERVIEW.sourceVersions} versions registered</span><Icon name="arrow-right" size={18} /></Link><Link className="stat-card" href="/collections"><span className="stat-label">Collections</span><strong className="stat-value">{DEMO_OVERVIEW.collections}</strong><span className="stat-detail">Material collection available</span><Icon name="arrow-right" size={18} /></Link><Link className="stat-card stat-card-alert" href="/runs/run-demo-complete"><span className="stat-label">Unreviewed alerts</span><strong className="stat-value">{DEMO_OVERVIEW.unreviewedAlerts}</strong><span className="stat-detail">High priority first in Inbox</span><Icon name="arrow-right" size={18} /></Link></section>

      <div className="overview-columns"><section aria-labelledby="source-pair-title" className="panel"><div className="panel-header"><div><p className="section-kicker">Registered source</p><h2 id="source-pair-title">{DEMO_OVERVIEW.source.title}</h2></div><Link className="text-link" href="/sources">View source</Link></div><p className="panel-subtitle">{DEMO_OVERVIEW.source.issuer} · {DEMO_OVERVIEW.source.jurisdiction}</p><div className="version-pair"><div><span>Earlier version</span><strong>{DEMO_OVERVIEW.source.oldVersion}</strong><small>Published 1 Sep 2026</small></div><div className="version-arrow"><Icon name="arrow-right" size={18} /></div><div><span>Later version</span><strong>{DEMO_OVERVIEW.source.newVersion}</strong><small>Published 1 Dec 2026</small></div></div><div className="panel-footer-note"><Icon name="info" size={16} /><span>Version order is selected explicitly for every comparison.</span></div></section><section aria-labelledby="latest-runs-title" className="panel"><div className="panel-header"><div><p className="section-kicker">Activity</p><h2 id="latest-runs-title">Latest runs</h2></div><Link className="text-link" href="/runs/run-demo-complete">Open Inbox</Link></div><div className="run-list">{DEMO_OVERVIEW.runs.map((run) => <Link className="run-row" href={`/runs/${run.id}`} key={run.id}><span className="run-row-main"><strong>{run.label}</strong><span>{run.compared}</span></span><span className="run-row-meta"><StatusChip status={run.status} /><span className="run-alert-count">{run.alerts} {run.alerts === 1 ? "alert" : "alerts"}</span></span></Link>)}</div></section></div>

      <section aria-labelledby="coverage-title" className="coverage-panel"><div className="coverage-icon"><Icon name="search" size={20} /></div><div><h2 id="coverage-title">{COPY.COMPARED_SELECTED}</h2><p>{COPY.COVERAGE_STATEMENT}. A no-match result is not a claim that every material is current.</p></div><Link className="button button-secondary" href="/runs/run-demo-complete">Review comparison <Icon name="arrow-right" size={16} /></Link></section>
      <NotClaimedPanel />
    </div>
  );
}

