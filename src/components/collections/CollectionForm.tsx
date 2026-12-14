"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { collectionSchema, validationErrors, type CollectionInput } from "@/lib/schemas";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { FormMessage } from "@/components/forms/FormMessage";

const INITIAL: CollectionInput = { name: "", jurisdiction: "", electionContext: "" };

export function CollectionForm() {
  const router = useRouter();
  const { createCollection } = useWorkspace();
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = collectionSchema.safeParse(values);
    if (!parsed.success) { setErrors(validationErrors(parsed.error)); return; }
    router.push(`/collections/${createCollection(parsed.data)}`);
  }
  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <div className="form-grid">
        <label className="field field-wide">Name<input value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} aria-invalid={Boolean(errors.name)} /><FormMessage>{errors.name}</FormMessage></label>
        <label className="field">Jurisdiction<input value={values.jurisdiction} onChange={(event) => setValues((current) => ({ ...current, jurisdiction: event.target.value }))} aria-invalid={Boolean(errors.jurisdiction)} /><FormMessage>{errors.jurisdiction}</FormMessage></label>
        <label className="field">Election context<input value={values.electionContext} onChange={(event) => setValues((current) => ({ ...current, electionContext: event.target.value }))} aria-invalid={Boolean(errors.electionContext)} /><FormMessage>{errors.electionContext}</FormMessage></label>
      </div>
      <div className="form-actions"><button className="button button-primary" type="submit">Create collection</button></div>
    </form>
  );
}
