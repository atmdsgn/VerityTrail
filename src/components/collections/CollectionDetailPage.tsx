"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useWorkspace, useCollectionSnapshot } from "@/components/providers/WorkspaceProvider";
import { DemoBadge, StatusChip } from "@/components/ui/StatusChip";
import { MaterialForm } from "@/components/collections/MaterialForm";

export function CollectionDetailPage({ collectionId }: { collectionId: string }) {
  const { collections, materials, versions } = useWorkspace();
  const collection = collections.find((candidate) => candidate.id === collectionId);
  const snapshot = useCollectionSnapshot(collectionId);
  const [showForm, setShowForm] = useState(false);
  const collectionMaterials = useMemo(() => materials.filter((material) => material.collectionId === collectionId && !material.removedAt), [materials, collectionId]);
  if (!collection) return <div className="page-container page-content"><h1>Collection not found</h1><Link className="text-link" href="/collections">Return to collections</Link></div>;
  return <div className="page-container page-content"><div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span><Link href="/collections">Collection</Link><span>/</span><strong>{collection.name}</strong></div><div className="page-heading-row"><div><div className="title-with-badge"><h1>{collection.name}</h1>{collection.name.startsWith("DEMO") ? <DemoBadge /> : null}</div><p className="lead">{collection.jurisdiction} · {collection.electionContext}</p></div><button className="button button-primary" type="button" onClick={() => setShowForm((open) => !open)}>{showForm ? "Close form" : "Add material"}</button></div>{showForm ? <section className="stack-section"><div className="section-heading"><div><p className="section-kicker">New material</p><h2>Material details</h2></div></div><MaterialForm collectionId={collectionId} /></section> : null}<section className="stack-section"><div className="section-heading"><div><p className="section-kicker">Collection scope</p><h2>{collectionMaterials.length} active material{collectionMaterials.length === 1 ? "" : "s"}</h2></div><p>Included/excluded status uses the same rules as comparison preflight.</p></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Material</th><th>Owner</th><th>Language</th><th>Latest version</th><th>Included in next run?</th></tr></thead><tbody>{collectionMaterials.map((material) => { const item = snapshot.find((candidate) => candidate.materialId === material.id); const version = versions.find((candidate) => candidate.materialId === material.id); return <tr key={material.id}><td><strong>{material.title}</strong>{material.isDemo ? <span className="table-badge"><DemoBadge /></span> : null}</td><td>{material.owner}</td><td><span lang={material.language}>{material.language}</span></td><td>{version ? <><span className="table-status"><StatusChip status={version.extractionStatus === "complete" ? "complete" : version.extractionStatus === "incomplete" ? "partial" : "queued"} /></span><small>{version.declaredVersion}</small></> : "No version"}</td><td>{item?.included ? <span className="included-label">Yes</span> : <span className="excluded-label">No: {item?.exclusionReason ?? "Not eligible"}</span>}</td></tr>; })}</tbody></table></div></section></div>;
}
