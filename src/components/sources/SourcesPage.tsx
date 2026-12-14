"use client";

import Link from "next/link";
import { useState } from "react";
import { DemoBadge } from "@/components/ui/StatusChip";
import { Icon } from "@/components/ui/Icon";
import { SourceForm } from "@/components/sources/SourceForm";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";

export function SourcesPage() {
  const { sources, versions } = useWorkspace();
  const [showForm, setShowForm] = useState(false);
  return (
    <div className="page-container page-content">
      <div className="breadcrumbs"><Link href="/">Workspace</Link><span aria-hidden="true">/</span><strong>Sources</strong></div>
      <div className="page-heading-row"><div><div className="title-with-badge"><h1>Sources &amp; uploads</h1><DemoBadge /></div><p className="lead">Register the documents your team is tracking, then keep each selected version visible and attributable.</p></div><button className="button button-primary" type="button" onClick={() => setShowForm((open) => !open)}><Icon name="file" size={18} />{showForm ? "Close form" : "Create source"}</button></div>
      {showForm ? <section className="stack-section"><div className="section-heading"><div><p className="section-kicker">New source</p><h2>Source details</h2></div><p>Source URLs are references only; VerityTrail never fetches them.</p></div><SourceForm compact /></section> : null}
      <section className="stack-section"><div className="section-heading"><div><p className="section-kicker">Workspace sources</p><h2>{sources.length} source {sources.length === 1 ? "document" : "documents"}</h2></div><span className="muted-copy">Published dates and upload times stay separate.</span></div><div className="record-list">{sources.map((source) => { const sourceVersions = versions.filter((version) => version.sourceId === source.id); return <Link className="record-card" href={`/sources/${source.id}`} key={source.id}><div className="record-card-icon"><Icon name="file" size={20} /></div><div className="record-card-main"><div className="record-card-title"><h3>{source.title}</h3>{source.isDemo ? <DemoBadge /> : null}</div><p>{source.issuer} · {source.jurisdiction} · {source.electionContext}</p><span>{sourceVersions.length} registered version{sourceVersions.length === 1 ? "" : "s"} · Provenance {source.provenanceStatus}</span></div><Icon name="arrow-right" size={18} /></Link>; })}</div></section>
    </div>
  );
}
