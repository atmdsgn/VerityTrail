import { describe, expect, it } from "vitest";
import { buildEvidencePack, csvSafe, renderCsv, renderHtml } from "./export";
import { createDemoWorkspace } from "./domain";

describe("evidence pack export", () => {
  it("neutralizes spreadsheet formulas", () => {
    expect(csvSafe('=HYPERLINK("http://x","y")')).toBe('"\'=HYPERLINK(""http://x"",""y"")"');
    expect(csvSafe("-2+3")).toBe("'-2+3");
    expect(csvSafe("safe value")).toBe("safe value");
  });

  it("renders the same selected alert through CSV and HTML", () => {
    const pack = buildEvidencePack(createDemoWorkspace(), "run-demo-complete", ["alert-demo-deadline-flyer"]);
    expect(pack.alerts).toHaveLength(1);
    expect(renderCsv(pack)).toContain("alert-demo-deadline-flyer");
    expect(renderHtml(pack)).toContain("Register to vote before 31 December 2026");
    expect(renderHtml(pack)).toContain(pack.coverage_statement);
  });

  it("verifies every seeded alert before exporting the complete demo run", () => {
    const pack = buildEvidencePack(createDemoWorkspace(), "run-demo-complete");
    expect(pack.alerts).toHaveLength(3);
    expect(pack.alerts.every((alert) => alert.old_wording.text.length > 0)).toBe(true);
  });

  it("fails closed when an evidence range is tampered", () => {
    const demo = createDemoWorkspace();
    demo.changes[0].oldHighlights[0].end = 9999;
    expect(() => buildEvidencePack(demo, "run-demo-complete")).toThrow("EVIDENCE_UNVERIFIABLE");
  });
});

