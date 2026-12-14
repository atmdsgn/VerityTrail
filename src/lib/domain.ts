export type Role = "curator" | "reviewer" | "admin";
export type ExtractionStatus =
  | "pending"
  | "extracting"
  | "complete"
  | "incomplete"
  | "failed"
  | "rejected";
export type RunStatus = "queued" | "running" | "partial" | "complete" | "failed";
export type SourceProvenance = "unverified" | "verified" | "conflicting";

export type Workspace = {
  id: string;
  name: string;
  context: string;
  jurisdiction: string;
  aiEnabled: boolean;
  purgeAfter: string;
  isDemo: boolean;
};

export type SourceDocument = {
  id: string;
  workspaceId: string;
  title: string;
  issuer: string;
  jurisdiction: string;
  electionContext: string;
  sourceUrl?: string;
  provenanceStatus: SourceProvenance;
  createdAt: string;
  isDemo: boolean;
};

export type Collection = {
  id: string;
  workspaceId: string;
  name: string;
  electionContext: string;
  jurisdiction: string;
  createdAt: string;
};

export type Material = {
  id: string;
  collectionId: string;
  workspaceId: string;
  title: string;
  owner: string;
  language: string;
  context: string;
  removedAt?: string;
  isDemo: boolean;
};

export type DocumentVersion = {
  id: string;
  workspaceId: string;
  kind: "source" | "material";
  sourceId?: string;
  materialId?: string;
  declaredVersion: string;
  publishedAt?: string;
  uploadedAt: string;
  uploadedBy: string;
  sha256: string;
  originalFilename: string;
  sizeBytes: number;
  rightsConfirmed: boolean;
  pageCount?: number;
  extractionStatus: ExtractionStatus;
  extractionMessage?: string;
  warnings: string[];
  isDemo: boolean;
};

export type CollectionSnapshotItem = {
  materialId: string;
  materialVersionId?: string;
  title: string;
  owner: string;
  included: boolean;
  exclusionReason?: string;
};

export type ComparisonRun = {
  id: string;
  workspaceId: string;
  oldVersionId: string;
  newVersionId: string;
  collectionId: string;
  collectionSnapshot: CollectionSnapshotItem[];
  status: RunStatus;
  stage?: string;
  progressPct: number;
  createdAt: string;
  comparedAt?: string;
  errors: string[];
  isDemo: boolean;
};

export type HighlightKind = "removed" | "added" | "matched";

export type HighlightRange = {
  start: number;
  end: number;
  kind: HighlightKind;
};

export type ChangeType = "added" | "removed" | "changed";
export type Priority = "high" | "normal";
export type ConfidenceBand = "strong" | "likely" | "uncertain";
export type ReviewState = "unreviewed" | "confirmed_impact" | "dismissed" | "needs_information";
export type AiStatus = "ok" | "unavailable" | "disabled" | "not_run";

export type ReviewHistoryEntry = {
  state: Exclude<ReviewState, "unreviewed">;
  reason: string;
  reviewer: string;
  at: string;
  revision: number;
};

export type ComparisonChange = {
  id: string;
  runId: string;
  category: string;
  categoryLabel: string;
  type: ChangeType;
  flags: string[];
  oldText: string;
  newText: string;
  oldPage: number;
  newPage: number;
  oldHighlights: HighlightRange[];
  newHighlights: HighlightRange[];
  priority: Priority;
  candidateCount: number;
};

export type ComparisonAlert = {
  id: string;
  runId: string;
  changeId: string;
  materialVersionId: string;
  materialTitle: string;
  materialOwner: string;
  passage: string;
  passagePage: number;
  passageHighlights: HighlightRange[];
  confidenceBand: ConfidenceBand;
  score: number;
  reasons: string[];
  reviewState: ReviewState;
  reviewRevision: number;
  reviewReason?: string;
  reviewer?: string;
  decidedAt?: string;
  history: ReviewHistoryEntry[];
  aiStatus: AiStatus;
  aiSummary?: string;
};

export type WorkspaceData = {
  workspace: Workspace;
  currentUser: { id: string; name: string; email: string; role: Role };
  sources: SourceDocument[];
  collections: Collection[];
  materials: Material[];
  versions: DocumentVersion[];
  runs: ComparisonRun[];
  changes: ComparisonChange[];
  alerts: ComparisonAlert[];
};

export type PreflightBlocker = {
  code:
    | "SAME_VERSION"
    | "CONTEXT_MISMATCH"
    | "VERSION_INCOMPLETE"
    | "EMPTY_COLLECTION";
  message: string;
  fix: string;
};

export type PreflightResult = {
  canRun: boolean;
  blockers: PreflightBlocker[];
  warnings: string[];
  snapshot: CollectionSnapshotItem[];
};

export const DEMO_IDS = {
  workspace: "workspace-demo",
  source: "source-demo-guidelines",
  collection: "collection-demo-civic",
  oldVersion: "version-demo-v1",
  newVersion: "version-demo-v2",
  materialOne: "material-demo-flyer",
  materialTwo: "material-demo-handbook",
  materialThree: "material-demo-media-guide",
  materialExcluded: "material-demo-other-context",
  materialIncomplete: "material-demo-scanned-poster",
  materialVersionOne: "material-version-demo-flyer-v1",
  materialVersionTwo: "material-version-demo-handbook-v1",
  materialVersionThree: "material-version-demo-media-v1",
  materialVersionExcluded: "material-version-demo-other-context-v1",
  materialVersionIncomplete: "material-version-demo-scanned-v1",
  runComplete: "run-demo-complete",
  runPartial: "run-demo-partial",
  runFailed: "run-demo-failed",
  changeDeadline: "change-demo-deadline",
  changeAccreditation: "change-demo-accreditation",
  alertDeadlineFlyer: "alert-demo-deadline-flyer",
  alertDeadlineHandbook: "alert-demo-deadline-handbook",
  alertAccreditationHandbook: "alert-demo-accreditation-handbook",
} as const;

export function createId(prefix: string) {
  const id = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return `${prefix}-${id}`;
}

function isoDate(daysFromNow: number) {
  const value = new Date();
  value.setDate(value.getDate() + daysFromNow);
  return value.toISOString();
}

export function createDemoWorkspace(): WorkspaceData {
  const workspace: Workspace = {
    id: DEMO_IDS.workspace,
    name: "Demo civic workspace",
    context: "Demo election cycle",
    jurisdiction: "Nigeria (Demo)",
    aiEnabled: true,
    purgeAfter: isoDate(31),
    isDemo: true,
  };

  const source: SourceDocument = {
    id: DEMO_IDS.source,
    workspaceId: workspace.id,
    title: "DEMO Continuous Voter Registration Guidelines",
    issuer: "Demo Issuer",
    jurisdiction: "Nigeria (Demo)",
    electionContext: workspace.context,
    sourceUrl: "https://example.test/demo-guidelines",
    provenanceStatus: "unverified",
    createdAt: "2026-09-01T09:00:00.000Z",
    isDemo: true,
  };

  const collection: Collection = {
    id: DEMO_IDS.collection,
    workspaceId: workspace.id,
    name: "DEMO Civic collection",
    electionContext: workspace.context,
    jurisdiction: workspace.jurisdiction,
    createdAt: "2026-09-01T09:00:00.000Z",
  };

  const materials: Material[] = [
    {
      id: DEMO_IDS.materialOne,
      collectionId: collection.id,
      workspaceId: workspace.id,
      title: "DEMO Register Now flyer",
      owner: "Demo Civic Group",
      language: "en",
      context: workspace.context,
      isDemo: true,
    },
    {
      id: DEMO_IDS.materialTwo,
      collectionId: collection.id,
      workspaceId: workspace.id,
      title: "DEMO Voter Handbook (excerpt)",
      owner: "Demo Media House",
      language: "en",
      context: workspace.context,
      isDemo: true,
    },
    {
      id: DEMO_IDS.materialThree,
      collectionId: collection.id,
      workspaceId: workspace.id,
      title: "DEMO Media Guide (excerpt)",
      owner: "Demo Newsroom",
      language: "en",
      context: workspace.context,
      isDemo: true,
    },
    {
      id: DEMO_IDS.materialExcluded,
      collectionId: collection.id,
      workspaceId: workspace.id,
      title: "DEMO Other-context handbook",
      owner: "Demo Civic Group",
      language: "en",
      context: "Another election context",
      isDemo: true,
    },
    {
      id: DEMO_IDS.materialIncomplete,
      collectionId: collection.id,
      workspaceId: workspace.id,
      title: "DEMO Scanned poster",
      owner: "Demo Civic Group",
      language: "en",
      context: workspace.context,
      isDemo: true,
    },
  ];

  const versions: DocumentVersion[] = [
    {
      id: DEMO_IDS.oldVersion,
      workspaceId: workspace.id,
      kind: "source",
      sourceId: source.id,
      declaredVersion: "v1",
      publishedAt: "2026-09-01",
      uploadedAt: "2026-09-02T10:00:00.000Z",
      uploadedBy: "demo-curator",
      sha256: "a".repeat(64),
      originalFilename: "demo-guidelines-v1.txt",
      sizeBytes: 1280,
      rightsConfirmed: true,
      pageCount: 2,
      extractionStatus: "complete",
      warnings: [],
      isDemo: true,
    },
    {
      id: DEMO_IDS.newVersion,
      workspaceId: workspace.id,
      kind: "source",
      sourceId: source.id,
      declaredVersion: "v2",
      publishedAt: "2026-11-10",
      uploadedAt: "2026-11-11T10:00:00.000Z",
      uploadedBy: "demo-curator",
      sha256: "b".repeat(64),
      originalFilename: "demo-guidelines-v2.txt",
      sizeBytes: 1490,
      rightsConfirmed: true,
      pageCount: 2,
      extractionStatus: "complete",
      warnings: [],
      isDemo: true,
    },
    ...materials.map((material, index): DocumentVersion => ({
      id: [
        DEMO_IDS.materialVersionOne,
        DEMO_IDS.materialVersionTwo,
        DEMO_IDS.materialVersionThree,
        DEMO_IDS.materialVersionExcluded,
        DEMO_IDS.materialVersionIncomplete,
      ][index],
      workspaceId: workspace.id,
      kind: "material",
      materialId: material.id,
      declaredVersion: "uploaded",
      uploadedAt: "2026-11-12T10:00:00.000Z",
      uploadedBy: "demo-curator",
      sha256: `${index + 1}`.repeat(64),
      originalFilename: `${material.title.toLowerCase().replaceAll(" ", "-")}.txt`,
      sizeBytes: 640 + index * 80,
      rightsConfirmed: true,
      pageCount: 1,
      extractionStatus: index === 4 ? "incomplete" : "complete",
      extractionMessage:
        index === 4
          ? "Page 1 contains no extractable text (likely scanned). Upload a text-based PDF."
          : undefined,
      warnings: [],
      isDemo: true,
    })),
  ];

  const snapshot = buildSnapshot(collection, materials, versions);
  const now = "2026-12-12T10:32:00.000Z";
  const runs: ComparisonRun[] = [
    {
      id: DEMO_IDS.runComplete,
      workspaceId: workspace.id,
      oldVersionId: DEMO_IDS.oldVersion,
      newVersionId: DEMO_IDS.newVersion,
      collectionId: collection.id,
      collectionSnapshot: snapshot,
      status: "complete",
      stage: "finalize",
      progressPct: 100,
      createdAt: now,
      comparedAt: now,
      errors: [],
      isDemo: true,
    },
    {
      id: DEMO_IDS.runPartial,
      workspaceId: workspace.id,
      oldVersionId: DEMO_IDS.oldVersion,
      newVersionId: DEMO_IDS.newVersion,
      collectionId: collection.id,
      collectionSnapshot: snapshot,
      status: "partial",
      stage: "ai",
      progressPct: 95,
      createdAt: "2026-12-11T16:04:00.000Z",
      comparedAt: "2026-12-11T16:04:00.000Z",
      errors: ["AI summary unavailable"],
      isDemo: true,
    },
    {
      id: DEMO_IDS.runFailed,
      workspaceId: workspace.id,
      oldVersionId: DEMO_IDS.oldVersion,
      newVersionId: DEMO_IDS.oldVersion,
      collectionId: collection.id,
      collectionSnapshot: snapshot,
      status: "failed",
      stage: "diff",
      progressPct: 40,
      createdAt: "2026-12-10T09:18:00.000Z",
      errors: ["Demo failure in diff stage"],
      isDemo: true,
    },
  ];

  const completeFixtures = createComparisonFixtures(DEMO_IDS.runComplete, snapshot);
  const partialFixtures = createComparisonFixtures(DEMO_IDS.runPartial, snapshot);

  return {
    workspace,
    currentUser: {
      id: "demo-curator",
      name: "Ada Okafor",
      email: "ada@demo.veritytrail.test",
      role: "curator",
    },
    sources: [source],
    collections: [collection],
    materials,
    versions,
    runs,
    changes: [...completeFixtures.changes, ...partialFixtures.changes],
    alerts: [...completeFixtures.alerts, ...partialFixtures.alerts],
  };
}

export function createComparisonFixtures(
  runId: string,
  snapshot: CollectionSnapshotItem[],
) {
  const flyer = snapshot.find((item) => item.materialId === DEMO_IDS.materialOne);
  const handbook = snapshot.find((item) => item.materialId === DEMO_IDS.materialTwo);
  const flyerVersionId = flyer?.materialVersionId ?? DEMO_IDS.materialVersionOne;
  const handbookVersionId = handbook?.materialVersionId ?? DEMO_IDS.materialVersionTwo;
  const deadlineChangeId = runId === DEMO_IDS.runComplete || runId === DEMO_IDS.runPartial
    ? `${DEMO_IDS.changeDeadline}-${runId}`
    : createId("change");
  const accreditationChangeId = runId === DEMO_IDS.runComplete || runId === DEMO_IDS.runPartial
    ? `${DEMO_IDS.changeAccreditation}-${runId}`
    : createId("change");

  const deadlineOld = "Register to vote before 31 December 2026 at any registration centre.";
  const deadlineNew = "Register to vote before 15 January 2027 at any registration centre.";
  const accreditationOld = "At the polling unit, present your PVC for accreditation before you vote.";
  const accreditationNew = "At the polling unit, present your PVC for accreditation before voting begins.";
  const changes: ComparisonChange[] = [
    {
      id: deadlineChangeId,
      runId,
      category: "deadlines_timelines",
      categoryLabel: "Deadlines & timelines",
      type: "changed",
      flags: ["date_change", "deadline"],
      oldText: deadlineOld,
      newText: deadlineNew,
      oldPage: 1,
      newPage: 1,
      oldHighlights: [{ start: 24, end: 40, kind: "removed" }],
      newHighlights: [{ start: 24, end: 39, kind: "added" }],
      priority: "high",
      candidateCount: 2,
    },
    {
      id: accreditationChangeId,
      runId,
      category: "eligibility_procedure",
      categoryLabel: "Eligibility & procedure",
      type: "changed",
      flags: ["procedure_change"],
      oldText: accreditationOld,
      newText: accreditationNew,
      oldPage: 2,
      newPage: 2,
      oldHighlights: [{ start: 56, end: 72, kind: "removed" }],
      newHighlights: [{ start: 56, end: 77, kind: "added" }],
      priority: "normal",
      candidateCount: 1,
    },
  ];

  const alerts: ComparisonAlert[] = [
    {
      id: runId === DEMO_IDS.runComplete ? DEMO_IDS.alertDeadlineFlyer : createId("alert"),
      runId,
      changeId: deadlineChangeId,
      materialVersionId: flyerVersionId,
      materialTitle: "DEMO Register Now flyer",
      materialOwner: "Demo Civic Group",
      passage: deadlineOld,
      passagePage: 1,
      passageHighlights: [{ start: 24, end: 40, kind: "matched" }],
      confidenceBand: "strong",
      score: 0.92,
      reasons: ["The passage contains the changed deadline.", "Material is in the selected collection."],
      reviewState: "unreviewed",
      reviewRevision: 0,
      history: [],
      aiStatus: "ok",
      aiSummary: "The flyer repeats the earlier registration deadline and may need review.",
    },
    {
      id: runId === DEMO_IDS.runComplete ? DEMO_IDS.alertDeadlineHandbook : createId("alert"),
      runId,
      changeId: deadlineChangeId,
      materialVersionId: handbookVersionId,
      materialTitle: "DEMO Voter Handbook (excerpt)",
      materialOwner: "Demo Media House",
      passage: "After registration, collect your PVC within 30 days of notification.",
      passagePage: 1,
      passageHighlights: [],
      confidenceBand: "likely",
      score: 0.78,
      reasons: ["The material is adjacent to the affected registration guidance."],
      reviewState: "unreviewed",
      reviewRevision: 0,
      history: [],
      aiStatus: "unavailable",
    },
    {
      id: runId === DEMO_IDS.runComplete ? DEMO_IDS.alertAccreditationHandbook : createId("alert"),
      runId,
      changeId: accreditationChangeId,
      materialVersionId: handbookVersionId,
      materialTitle: "DEMO Voter Handbook (excerpt)",
      materialOwner: "Demo Media House",
      passage: accreditationOld,
      passagePage: 2,
      passageHighlights: [{ start: 56, end: 72, kind: "matched" }],
      confidenceBand: "uncertain",
      score: 0.54,
      reasons: ["The passage shares the accreditation procedure wording.", "Ranking aid only; human review is required."],
      reviewState: "unreviewed",
      reviewRevision: 0,
      history: [],
      aiStatus: "disabled",
    },
  ];

  return { changes, alerts };
}

export function buildSnapshot(
  collection: Collection,
  materials: Material[],
  versions: DocumentVersion[],
): CollectionSnapshotItem[] {
  return materials
    .filter((material) => material.collectionId === collection.id && !material.removedAt)
    .map((material) => {
      const version = versions.find(
        (candidate) => candidate.materialId === material.id,
      );
      const contextMatches = material.context === collection.electionContext;
      const ready = version?.extractionStatus === "complete";

      return {
        materialId: material.id,
        materialVersionId: version?.id,
        title: material.title,
        owner: material.owner,
        included: contextMatches && ready,
        exclusionReason: !contextMatches
          ? "Context does not match this collection"
          : !version
            ? "No uploaded version"
            : !ready
              ? version.extractionMessage ?? "Version extraction is not complete"
              : undefined,
      };
    });
}

export function preflightComparison(
  oldVersion: DocumentVersion | undefined,
  newVersion: DocumentVersion | undefined,
  collection: Collection | undefined,
  materials: Material[],
  versions: DocumentVersion[],
): PreflightResult {
  const blockers: PreflightBlocker[] = [];
  const warnings: string[] = [];
  const snapshot = collection
    ? buildSnapshot(collection, materials, versions)
    : [];

  if (!oldVersion || !newVersion || !collection) {
    return {
      canRun: false,
      blockers: [],
      warnings,
      snapshot,
    };
  }

  if (oldVersion.id === newVersion.id) {
    blockers.push({
      code: "SAME_VERSION",
      message: "Choose two different source versions.",
      fix: "Select an earlier version and a later version.",
    });
  }

  if (
    !oldVersion.sourceId ||
    !newVersion.sourceId ||
    oldVersion.sourceId !== newVersion.sourceId
  ) {
    blockers.push({
      code: "CONTEXT_MISMATCH",
      message: "The selected versions do not belong to the same source.",
      fix: "Select both versions from one source document.",
    });
  }

  if (
    oldVersion.extractionStatus !== "complete" ||
    newVersion.extractionStatus !== "complete"
  ) {
    blockers.push({
      code: "VERSION_INCOMPLETE",
      message: "Both source versions must finish extraction before comparison.",
      fix: "Wait for extraction to finish or upload a readable text-based file.",
    });
  }

  const included = snapshot.filter((item) => item.included);
  if (included.length === 0) {
    blockers.push({
      code: "EMPTY_COLLECTION",
      message: "This collection has no eligible material versions.",
      fix: "Upload a complete material version in the same election context.",
    });
  }

  if (snapshot.some((item) => !item.included)) {
    warnings.push("Some materials will be excluded from this comparison.");
  }

  return {
    canRun: blockers.length === 0,
    blockers,
    warnings,
    snapshot,
  };
}
