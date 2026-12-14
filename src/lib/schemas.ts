import { z } from "zod";

const requiredText = (label: string) =>
  z.string().trim().min(1, `${label} is required.`);

export const sourceSchema = z.object({
  title: requiredText("Title"),
  issuer: requiredText("Issuer"),
  jurisdiction: requiredText("Jurisdiction"),
  electionContext: requiredText("Election context"),
  sourceUrl: z
    .string()
    .trim()
    .refine((value) => value === "" || /^https?:\/\//i.test(value), {
      message: "Enter an http or https URL, or leave this field blank.",
    }),
});

export const collectionSchema = z.object({
  name: requiredText("Name"),
  jurisdiction: requiredText("Jurisdiction"),
  electionContext: requiredText("Election context"),
});

export const materialSchema = z.object({
  title: requiredText("Title"),
  owner: requiredText("Owner"),
  language: requiredText("Language"),
  context: requiredText("Context"),
  rightsConfirmed: z.literal(true, {
    error: "Confirm that this file is public or that you are authorized to upload it.",
  }),
});

export type SourceInput = z.infer<typeof sourceSchema>;
export type CollectionInput = z.infer<typeof collectionSchema>;
export type MaterialInput = z.infer<typeof materialSchema>;

export function validationErrors(error: z.ZodError) {
  return Object.fromEntries(
    error.issues.map((issue) => [String(issue.path[0] ?? "form"), issue.message]),
  );
}
