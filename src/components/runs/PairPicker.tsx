"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { COPY } from "@/lib/copy";
import { preflightComparison, type PreflightResult } from "@/lib/domain";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";

const EMPTY_RESULT: PreflightResult = { canRun: false, blockers: [], warnings: [], snapshot: [] };

export function PairPicker({ sourceId }: { sourceId: string }) {
  const router = useRouter();
  const { versions, collections, materials, createRun } = useWorkspace();
  const sourceVersions = useMemo(() => versions.filter((version) => version.sourceId === sourceId), [versions, sourceId]);
  const [oldVersionId, setOldVersionId] = useState(sourceVersions[0]?.id ?? "");
  const [newVersionId, setNewVersionId] = useState(sourceVersions[1]?.id ?? "");
  const [collectionId, setCollectionId] = useState(collections[0]?.id ?? "");
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [preflight, setPreflight] = useState<PreflightResult>(EMPTY_RESULT);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    setChecking(true);
    const timer = window.setTimeout(() => {
      setPreflight(preflightComparison(
        versions.find((version) => version.id === oldVersionId),
        versions.find((version) => version.id === newVersionId),
        collections.find((collection) => collection.id === collectionId),
        materials,
        versions,
      ));
      setChecking(false);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [oldVersionId, newVersionId, collectionId, versions, collections, materials]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!preflight.canRun || !orderConfirmed) return;
    const id = createRun({ oldVersionId, newVersionId, collectionId, snapshot: preflight.snapshot });
    router.push(`/runs/${id}`);
  }

  return <form className="form-card pair-picker" onSubmit={submit}><div className="pair-grid"><label className="field">Earlier version<select value={oldVersionId} onChange={(event) => { setOldVersionId(event.target.value); setOrderConfirmed(false); }}>{sourceVersions.map((version) => <option key={version.id} value={version.id}>{version.declaredVersion} · published {version.publishedAt ?? "not provided"}</option>)}</select></label><label className="field">Later version<select value={newVersionId} onChange={(event) => { setNewVersionId(event.target.value); setOrderConfirmed(false); }}>{sourceVersions.map((version) => <option key={version.id} value={version.id}>{version.declaredVersion} · published {version.publishedAt ?? "not provided"}</option>)}</select></label><label className="field field-wide">Collection<select value={collectionId} onChange={(event) => setCollectionId(event.target.value)}>{collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.name} · {collection.electionContext}</option>)}</select></label></div><label className="checkbox-field order-confirm"><input type="checkbox" checked={orderConfirmed} onChange={(event) => setOrderConfirmed(event.target.checked)} /><span>I confirm the earlier/later order shown above.</span></label><div className="preflight-panel" aria-live="polite"><div className="preflight-heading"><strong>{checking ? "Checking comparison scope…" : preflight.canRun ? "Ready to compare" : "Comparison needs attention"}</strong>{preflight.snapshot.length ? <span>{preflight.snapshot.filter((item) => item.included).length} material versions eligible</span> : null}</div>{preflight.blockers.length ? <ul className="preflight-list">{preflight.blockers.map((blocker) => <li className="preflight-blocker" key={blocker.code}><strong>{blocker.message}</strong><span>{blocker.fix}</span><code>{blocker.code}</code></li>)}</ul> : null}{preflight.warnings.map((warning) => <p className="preflight-warning" key={warning}>{warning}</p>)}</div><div className="form-actions"><button className="button button-primary" disabled={!preflight.canRun || !orderConfirmed || checking} type="submit">Compare selected versions</button><span className="field-hint">{!orderConfirmed ? "Confirm the order to enable Compare." : preflight.canRun ? COPY.COVERAGE_STATEMENT : "Resolve the blockers above before comparing."}</span></div></form>;
}
