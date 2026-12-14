import { describe, expect, it } from "vitest";
import { createDemoWorkspace } from "./domain";
import { applyDecision } from "./reviews";

describe("review decisions", () => {
  it("appends a decision and increments the revision", () => {
    const demo = createDemoWorkspace();
    const alert = demo.alerts[0];
    const result = applyDecision(alert, "confirmed_impact", "The flyer repeats the changed deadline.", 0, "Ada Okafor", "2026-12-14T10:00:00.000Z");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.alert.reviewRevision).toBe(1);
      expect(result.alert.history).toHaveLength(1);
      expect(result.alert.reviewState).toBe("confirmed_impact");
    }
  });

  it("rejects a stale revision without changing the alert", () => {
    const demo = createDemoWorkspace();
    const alert = demo.alerts[0];
    const first = applyDecision(alert, "dismissed", "The wording is not used in this material.", 0, "Ada Okafor", "2026-12-14T10:00:00.000Z");
    if (!first.ok) throw new Error("expected first decision to succeed");
    const stale = applyDecision(first.alert, "confirmed_impact", "A second review should change the state.", 0, "Bayo Mensah", "2026-12-14T10:01:00.000Z");
    expect(stale).toMatchObject({ ok: false, code: "REVISION_CONFLICT" });
    if (!stale.ok && stale.code === "REVISION_CONFLICT") expect(stale.current.reviewRevision).toBe(1);
  });

  it("requires a useful reason", () => {
    const demo = createDemoWorkspace();
    expect(applyDecision(demo.alerts[0], "dismissed", "Too short", 0, "Ada Okafor", "2026-12-14T10:00:00.000Z")).toEqual({ ok: false, code: "INVALID_REASON" });
  });
});

