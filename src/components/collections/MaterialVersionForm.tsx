"use client";

import { useState } from "react";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { FormMessage } from "@/components/forms/FormMessage";
import { sha256File, validateUpload } from "@/lib/upload";

export function MaterialVersionForm({ materialId }: { materialId: string }) {
  const { addVersion, updateVersion } = useWorkspace();
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [rightsConfirmed, setRightsConfirmed] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateUpload(file, rightsConfirmed);
    if (!validation.valid || !file) { setError(validation.errors[0] ?? "Choose a file."); return; }
    const id = addVersion({ kind: "material", materialId, declaredVersion: "uploaded", uploadedBy: "demo-curator", sha256: await sha256File(file), originalFilename: file.name, sizeBytes: file.size, rightsConfirmed: true, extractionStatus: "pending", warnings: [], isDemo: false });
    setError(""); setNotice("Material version registered. Extraction is being simulated in demo mode."); setFile(undefined); setRightsConfirmed(false);
    window.setTimeout(() => updateVersion(id, { extractionStatus: "extracting" }), 500);
    window.setTimeout(() => updateVersion(id, { extractionStatus: "complete", pageCount: 1 }), 1400);
  }

  return <form className="form-card compact-form" onSubmit={submit} noValidate><label className="field">File<input type="file" accept=".pdf,.txt,application/pdf,text/plain" onChange={(event) => setFile(event.target.files?.[0])} /><span className="field-hint">PDF or strict UTF-8 text, up to 10 MB.</span></label><label className="checkbox-field"><input type="checkbox" checked={rightsConfirmed} onChange={(event) => setRightsConfirmed(event.target.checked)} /><span>I confirm this file is public or I am authorized to upload it.</span></label><FormMessage>{error}</FormMessage>{notice ? <p className="form-success" role="status">{notice}</p> : null}<div className="form-actions"><button className="button button-secondary" type="submit">Register material version</button></div></form>;
}
