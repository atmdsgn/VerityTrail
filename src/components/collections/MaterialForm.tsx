"use client";

import { useState } from "react";
import { materialSchema, validationErrors, type MaterialInput } from "@/lib/schemas";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { FormMessage } from "@/components/forms/FormMessage";

type MaterialFormValues = Omit<MaterialInput, "rightsConfirmed"> & { rightsConfirmed: boolean };
const INITIAL: MaterialFormValues = { title: "", owner: "", language: "en", context: "", rightsConfirmed: false };

export function MaterialForm({ collectionId }: { collectionId: string }) {
  const { createMaterial } = useWorkspace();
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = materialSchema.safeParse(values);
    if (!parsed.success) { setErrors(validationErrors(parsed.error)); return; }
    createMaterial(collectionId, parsed.data);
    setValues(INITIAL);
    setErrors({});
  }
  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <div className="form-grid">
        <label className="field field-wide">Title<input value={values.title} onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))} aria-invalid={Boolean(errors.title)} /><FormMessage>{errors.title}</FormMessage></label>
        <label className="field">Owner<input value={values.owner} onChange={(event) => setValues((current) => ({ ...current, owner: event.target.value }))} aria-invalid={Boolean(errors.owner)} /><FormMessage>{errors.owner}</FormMessage></label>
        <label className="field">Language<select value={values.language} onChange={(event) => setValues((current) => ({ ...current, language: event.target.value }))}><option value="en">English (en)</option><option value="yo">Yorùbá (yo)</option><option value="ha">Hausa (ha)</option><option value="ig">Igbo (ig)</option></select></label>
        <label className="field field-wide">Context<input value={values.context} onChange={(event) => setValues((current) => ({ ...current, context: event.target.value }))} aria-invalid={Boolean(errors.context)} /><FormMessage>{errors.context}</FormMessage></label>
      </div>
      <label className="checkbox-field"><input type="checkbox" checked={values.rightsConfirmed} onChange={(event) => setValues((current) => ({ ...current, rightsConfirmed: event.target.checked }))} /> <span>I confirm this file is public or I am authorized to upload it.</span></label>
      <FormMessage>{errors.rightsConfirmed}</FormMessage>
      <div className="form-actions"><button className="button button-primary" type="submit">Add material</button></div>
    </form>
  );
}
