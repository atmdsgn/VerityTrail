import { describe, expect, it } from "vitest";
import { COPY, FORBIDDEN_CLAIMS, NOT_CLAIMED_BODY } from "./copy";

describe("canonical product copy", () => {
  it("contains the evidence and honest-state labels", () => {
    expect(COPY.AI_DRAFT_LABEL).toContain("review required");
    expect(COPY.NO_MATCHES).toBe("No matches found in this collection");
    expect(COPY.COVERAGE_STATEMENT).toContain("materials you uploaded");
  });

  it("keeps forbidden completeness claims out of the non-claims copy", () => {
    for (const phrase of FORBIDDEN_CLAIMS) {
      expect(NOT_CLAIMED_BODY.toLowerCase()).not.toContain(phrase);
    }
  });
});
