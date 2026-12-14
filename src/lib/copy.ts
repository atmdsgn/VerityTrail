export const COPY = {
  POTENTIALLY_AFFECTED: "Potentially affected",
  AI_DRAFT_LABEL: "AI draft — review required",
  COMPARED_SELECTED: "Compared selected versions",
  NO_MATCHES: "No matches found in this collection",
  COVERAGE_STATEMENT: "This comparison only covers the materials you uploaded",
  AI_UNAVAILABLE: "AI summary unavailable",
  NOT_CLAIMED_TITLE: "What this tool does not claim",
  DEMO_BADGE: "Demo data",
  NO_CHANGES: "No substantive changes found between the selected versions",
} as const;

export const NOT_CLAIMED_BODY =
  "This tool compares the document versions you selected and searches only the materials you uploaded. It does not determine which document is legally authoritative, does not certify that any information is current or complete, does not publish or correct anything, and its AI drafts are suggestions for a human reviewer, not findings.";

export const FORBIDDEN_CLAIMS = [
  "the latest official version",
  "all materials are current",
] as const;
