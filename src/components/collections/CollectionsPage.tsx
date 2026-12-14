"use client";

import Link from "next/link";
import { useState } from "react";
import { CollectionForm } from "@/components/collections/CollectionForm";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { DemoBadge } from "@/components/ui/StatusChip";
import { Icon } from "@/components/ui/Icon";

export function CollectionsPage() {
  const { collections, materials } = useWorkspace();
  const [showForm, setShowForm] = useState(false);
  return <div className="page-container page-content"><div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span><strong>Collection</strong></div><div className="page-heading-row"><div><div className="title-with-badge"><h1>Material collections</h1><DemoBadge /></div><p className="lead">Group the materials that should be checked together for one election context.</p></div><button className="button button-primary" type="button" onClick={() => setShowForm((open) => !open)}>{showForm ? "Close form" : "Create collection"}</button></div>{showForm ? <section className="stack-section"><div className="section-heading"><div><p className="section-kicker">New collection</p><h2>Collection details</h2></div></div><CollectionForm /></section> : null}<section className="stack-section"><div className="section-heading"><div><p className="section-kicker">Workspace collections</p><h2>{collections.length} collection{collections.length === 1 ? "" : "s"}</h2></div><span className="muted-copy">A run freezes the exact material versions it considered.</span></div><div className="record-list">{collections.map((collection) => { const count = materials.filter((material) => material.collectionId === collection.id && !material.removedAt).length; return <Link className="record-card" href={`/collections/${collection.id}`} key={collection.id}><div className="record-card-icon"><Icon name="folder" size={20} /></div><div className="record-card-main"><div className="record-card-title"><h3>{collection.name}</h3>{collection.name.startsWith("DEMO") ? <DemoBadge /> : null}</div><p>{collection.jurisdiction} · {collection.electionContext}</p><span>{count} active material{count === 1 ? "" : "s"}</span></div><Icon name="arrow-right" size={18} /></Link>; })}</div></section></div>;
}
