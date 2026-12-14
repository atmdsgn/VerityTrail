"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  buildSnapshot,
  createComparisonFixtures,
  createDemoWorkspace,
  createId,
  type Collection,
  type CollectionSnapshotItem,
  type ComparisonRun,
  type DocumentVersion,
  type Material,
  type SourceDocument,
  type WorkspaceData,
} from "@/lib/domain";
import { applyDecision, type DecisionResult, type DecisionState } from "@/lib/reviews";
import type {
  CollectionInput,
  MaterialInput,
  SourceInput,
} from "@/lib/schemas";

const STORAGE_KEY = "veritytrail.workspace.demo.v1";

type WorkspaceContextValue = WorkspaceData & {
  createSource: (input: SourceInput) => string;
  createCollection: (input: CollectionInput) => string;
  createMaterial: (collectionId: string, input: MaterialInput) => string;
  addVersion: (input: Omit<DocumentVersion, "id" | "workspaceId" | "uploadedAt">) => string;
  createRun: (input: {
    oldVersionId: string;
    newVersionId: string;
    collectionId: string;
    snapshot: CollectionSnapshotItem[];
  }) => string;
  updateVersion: (versionId: string, patch: Partial<DocumentVersion>) => void;
  submitDecision: (alertId: string, state: DecisionState, reason: string, expectedRevision: number) => DecisionResult;
  resetDemo: () => void;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function readStoredData() {
  if (typeof window === "undefined") return createDemoWorkspace();
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (!value) return createDemoWorkspace();
    const stored = JSON.parse(value) as Partial<WorkspaceData>;
    const demo = createDemoWorkspace();
    return {
      ...demo,
      ...stored,
      changes: stored.changes ?? demo.changes,
      alerts: stored.alerts ?? demo.alerts,
    };
  } catch {
    return createDemoWorkspace();
  }
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<WorkspaceData>(() => createDemoWorkspace());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setData(readStoredData());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, hydrated]);

  const createSource = useCallback((input: SourceInput) => {
    const id = createId("source");
    const source: SourceDocument = {
      id,
      workspaceId: data.workspace.id,
      ...input,
      provenanceStatus: "unverified",
      createdAt: new Date().toISOString(),
      isDemo: false,
    };
    setData((current) => ({ ...current, sources: [...current.sources, source] }));
    return id;
  }, [data.workspace.id]);

  const createCollection = useCallback((input: CollectionInput) => {
    const id = createId("collection");
    const collection: Collection = {
      id,
      workspaceId: data.workspace.id,
      ...input,
      createdAt: new Date().toISOString(),
    };
    setData((current) => ({ ...current, collections: [...current.collections, collection] }));
    return id;
  }, [data.workspace.id]);

  const createMaterial = useCallback((collectionId: string, input: MaterialInput) => {
    const id = createId("material");
    const material: Material = {
      id,
      collectionId,
      workspaceId: data.workspace.id,
      title: input.title,
      owner: input.owner,
      language: input.language,
      context: input.context,
      isDemo: false,
    };
    setData((current) => ({ ...current, materials: [...current.materials, material] }));
    return id;
  }, [data.workspace.id]);

  const addVersion = useCallback((input: Omit<DocumentVersion, "id" | "workspaceId" | "uploadedAt">) => {
    const id = createId("version");
    const version: DocumentVersion = {
      ...input,
      id,
      workspaceId: data.workspace.id,
      uploadedAt: new Date().toISOString(),
    };
    setData((current) => ({ ...current, versions: [...current.versions, version] }));
    return id;
  }, [data.workspace.id]);

  const createRun = useCallback((input: {
    oldVersionId: string;
    newVersionId: string;
    collectionId: string;
    snapshot: CollectionSnapshotItem[];
  }) => {
    const id = createId("run");
    const run: ComparisonRun = {
      id,
      workspaceId: data.workspace.id,
      oldVersionId: input.oldVersionId,
      newVersionId: input.newVersionId,
      collectionId: input.collectionId,
      collectionSnapshot: input.snapshot,
      status: "queued",
      progressPct: 0,
      createdAt: new Date().toISOString(),
      errors: [],
      isDemo: false,
    };
    const fixtures = createComparisonFixtures(id, input.snapshot);
    setData((current) => ({
      ...current,
      runs: [run, ...current.runs],
      changes: [...fixtures.changes, ...current.changes],
      alerts: [...fixtures.alerts, ...current.alerts],
    }));
    window.setTimeout(() => {
      setData((current) => ({
        ...current,
        runs: current.runs.map((candidate) =>
          candidate.id === id
            ? { ...candidate, status: "running", stage: "diff", progressPct: 40 }
            : candidate,
        ),
      }));
    }, 500);
    window.setTimeout(() => {
      setData((current) => ({
        ...current,
        runs: current.runs.map((candidate) =>
          candidate.id === id
            ? { ...candidate, status: "complete", stage: "finalize", progressPct: 100, comparedAt: new Date().toISOString() }
            : candidate,
        ),
      }));
    }, 1300);
    return id;
  }, [data.workspace.id]);

  const updateVersion = useCallback((versionId: string, patch: Partial<DocumentVersion>) => {
    setData((current) => ({
      ...current,
      versions: current.versions.map((version) => version.id === versionId ? { ...version, ...patch } : version),
    }));
  }, []);

  const submitDecision = useCallback((alertId: string, state: DecisionState, reason: string, expectedRevision: number): DecisionResult => {
    let result: DecisionResult = { ok: false, code: "INVALID_REASON" };
    setData((current) => {
      const alert = current.alerts.find((candidate) => candidate.id === alertId);
      if (!alert) return current;
      const decision = applyDecision(alert, state, reason, expectedRevision, current.currentUser.name, new Date().toISOString());
      result = decision;
      if (!decision.ok) return current;
      return { ...current, alerts: current.alerts.map((candidate) => candidate.id === alertId ? decision.alert : candidate) };
    });
    return result;
  }, []);

  const resetDemo = useCallback(() => {
    setData(createDemoWorkspace());
  }, []);

  const value = useMemo<WorkspaceContextValue>(() => ({
    ...data,
    createSource,
    createCollection,
    createMaterial,
    addVersion,
    createRun,
    updateVersion,
    submitDecision,
    resetDemo,
  }), [data, createSource, createCollection, createMaterial, addVersion, createRun, updateVersion, submitDecision, resetDemo]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return context;
}

export function useCollectionSnapshot(collectionId: string) {
  const { collections, materials, versions } = useWorkspace();
  const collection = collections.find((candidate) => candidate.id === collectionId);
  return collection ? buildSnapshot(collection, materials, versions) : [];
}
