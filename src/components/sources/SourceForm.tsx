"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sourceSchema, validationErrors, type SourceInput } from "@/lib/schemas";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import { FormMessage } from "@/components/forms/FormMessage";

const INITIAL: SourceInput = { title: "", issuer: "", jurisdiction: "", electionContext: "", sourceUrl: "" };

export function SourceForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const { createSource } = useWorkspace();
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function update(name: keyof SourceInput, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = sourceSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(validationErrors(parsed.error));
      return;
    }
    const id = createSource(parsed.data);
    setValues(INITIAL);
    if (compact) router.push(`/sources/${id}`);
    else router.push(`/sources/${id}`);
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <div className="form-grid">
        <label className="field field-wide">Title<input value={values.title} onChange={(event) => update("title", event.target.value)} aria-invalid={Boolean(errors.title)} /> <FormMessage>{errors.title}</FormMessage></label>
        <label className="field">Issuer<input value={values.issuer} onChange={(event) => update("issuer", event.target.value)} aria-invalid={Boolean(errors.issuer)} /> <FormMessage>{errors.issuer}</FormMessage></label>
        <label className="field">Jurisdiction<input value={values.jurisdiction} onChange={(event) => update("jurisdiction", event.target.value)} aria-invalid={Boolean(errors.jurisdiction)} /> <FormMessage>{errors.jurisdiction}</FormMessage></label>
        <label className="field field-wide">Election context<input value={values.electionContext} onChange={(event) => update("electionContext", event.target.value)} aria-invalid={Boolean(errors.electionContext)} /> <FormMessage>{errors.electionContext}</FormMessage></label>
        <label className="field field-wide">Reference URL <span className="field-hint">optional, never fetched</span><input inputMode="url" placeholder="https://..." value={values.sourceUrl} onChange={(event) => update("sourceUrl", event.target.value)} aria-invalid={Boolean(errors.sourceUrl)} /> <FormMessage>{errors.sourceUrl}</FormMessage></label>
      </div>
      <div className="form-actions"><button className="button button-primary" type="submit">Create source</button></div>
    </form>
  );
}
