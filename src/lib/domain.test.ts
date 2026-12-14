import { describe, expect, it } from "vitest";
import {
  DEMO_IDS,
  buildSnapshot,
  createDemoWorkspace,
  preflightComparison,
} from "./domain";

describe("comparison preflight", () => {
  const data = createDemoWorkspace();
  const sourceVersions = data.versions.filter((version) => version.sourceId);
  const source = sourceVersions[0];
  const later = sourceVersions[1];
  const collection = data.collections[0];

  it("builds a snapshot and excludes mismatched or incomplete materials", () => {
    const snapshot = buildSnapshot(collection, data.materials, data.versions);
    expect(snapshot.filter((item) => item.included)).toHaveLength(3);
    expect(snapshot.find((item) => item.materialId === DEMO_IDS.materialExcluded)?.exclusionReason).toContain("Context");
    expect(snapshot.find((item) => item.materialId === DEMO_IDS.materialIncomplete)?.exclusionReason).toContain("extractable");
  });

  it("allows two ready versions with eligible materials", () => {
    const result = preflightComparison(source, later, collection, data.materials, data.versions);
    expect(result.canRun).toBe(true);
    expect(result.blockers).toHaveLength(0);
    expect(result.warnings).toHaveLength(1);
  });

  it("blocks same-version comparisons", () => {
    const result = preflightComparison(source, source, collection, data.materials, data.versions);
    expect(result.canRun).toBe(false);
    expect(result.blockers.map((blocker) => blocker.code)).toContain("SAME_VERSION");
  });
});
