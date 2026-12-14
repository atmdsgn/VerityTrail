"use client";

import { useState } from "react";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { FormMessage } from "@/components/forms/FormMessage";

export function VersionUploadForm({ sourceId }: { sourceId: string }) {
  const { addVersion, updateVersion } = useWorkspace();
  const [declaredVersion, setDeclaredVersion] = useState("");
  const [publishedAt, setPublishedAt] = useState("");
  const [fileName, setFileName] = useState("");
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!declaredVersion.trim() || !fileName || !rightsConfirmed) {
      setError("Add a version label, choose a file, and confirm upload rights.");
      return;
    }
    const versionId = addVersion({
      kind: "source",
      sourceId,
      declaredVersion: declaredVersion.trim(),
      publishedAt: publishedAt || undefined,
      uploadedBy: "demo-curator",
      sha256: "pending-hash".padEnd(64, "0"),
      originalFilename: fileName,
      sizeBytes: 0,
      rightsConfirmed: true,
      extractionStatus: "pending",
      warnings: [],
      isDemo: false,
    });
    setError("");
    setNotice("Upload registered. The demo worker will mark it ready shortly.");
    setDeclaredVersion(""); setPublishedAt(""); setFileName(""); setRightsConfirmed(false);
    window.setTimeout(() => updateVersion(versionId, { extractionStatus: "extracting" }), 500);
    window.setTimeout(() => updateVersion(versionId, { extractionStatus: "complete", pageCount: 1, sizeBytes: 1 }), 1400);
  }

  return <form className="form-card" onSubmit={submit} noValidate><div className="form-grid"><label className="field">Version label<input placeholder="v3" value={declaredVersion} onChange={(event) => setDeclaredVersion(event.target.value)} /></label><label className="field">Published date<input type="date" value={publishedAt} onChange={(event) => setPublishedAt(event.target.value)} /></label><label className="field field-wide">File<input type="file" accept=".pdf,.txt,application/pdf,text/plain" onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")} /><span className="field-hint">Demo mode accepts the file metadata and simulates extraction.</span></label></div><label className="checkbox-field"><input type="checkbox" checked={rightsConfirmed} onChange={(event) => setRightsConfirmed(event.target.checked)} /><span>I confirm this file is public or I am authorized to upload it.</span></label><FormMessage>{error}</FormMessage>{notice ? <p className="form-success" role="status">{notice}</p> : null}<div className="form-actions"><button className="button button-primary" type="submit">Register version</button></div></form>;
}
