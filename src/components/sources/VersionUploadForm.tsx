"use client";

import { useState } from "react";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { FormMessage } from "@/components/forms/FormMessage";
import { sha256File, validateUpload } from "@/lib/upload";

export function VersionUploadForm({ sourceId }: { sourceId: string }) {
  const { addVersion, updateVersion } = useWorkspace();
  const [declaredVersion, setDeclaredVersion] = useState("");
  const [publishedAt, setPublishedAt] = useState("");
  const [fileName, setFileName] = useState("");
  const [file, setFile] = useState<File>();
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Choose a file before registering the upload.");
      return;
    }
    const upload = validateUpload(file, rightsConfirmed);
    if (!declaredVersion.trim() || !upload.valid) {
      setError(upload.errors[0] ?? "Add a version label before registering the upload.");
      return;
    }
    const sha256 = await sha256File(file);
    const versionId = addVersion({
      kind: "source",
      sourceId,
      declaredVersion: declaredVersion.trim(),
      publishedAt: publishedAt || undefined,
      uploadedBy: "demo-curator",
      sha256,
      originalFilename: fileName,
      sizeBytes: file.size,
      rightsConfirmed: true,
      extractionStatus: "pending",
      warnings: [],
      isDemo: false,
    });
    setError("");
    setNotice("Upload registered. The demo worker will mark it ready shortly.");
    setDeclaredVersion(""); setPublishedAt(""); setFileName(""); setFile(undefined); setRightsConfirmed(false);
    window.setTimeout(() => updateVersion(versionId, { extractionStatus: "extracting" }), 500);
    window.setTimeout(() => updateVersion(versionId, { extractionStatus: "complete", pageCount: 1, sizeBytes: 1 }), 1400);
  }

  return <form className="form-card" onSubmit={submit} noValidate><div className="form-grid"><label className="field">Version label<input placeholder="v3" value={declaredVersion} onChange={(event) => setDeclaredVersion(event.target.value)} /></label><label className="field">Published date<input type="date" value={publishedAt} onChange={(event) => setPublishedAt(event.target.value)} /></label><label className="field field-wide">File<input type="file" accept=".pdf,.txt,application/pdf,text/plain" onChange={(event) => { const selected = event.target.files?.[0]; setFile(selected); setFileName(selected?.name ?? ""); }} /><span className="field-hint">Demo mode accepts the file metadata and simulates extraction.</span></label></div><label className="checkbox-field"><input type="checkbox" checked={rightsConfirmed} onChange={(event) => setRightsConfirmed(event.target.checked)} /><span>I confirm this file is public or I am authorized to upload it.</span></label><FormMessage>{error}</FormMessage>{notice ? <p className="form-success" role="status">{notice}</p> : null}<div className="form-actions"><button className="button button-primary" type="submit">Register version</button><span className="field-hint">{fileName ? `${fileName} selected` : "No file selected"}</span></div></form>;
}
