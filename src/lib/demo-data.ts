export type RunStatus = "complete" | "partial" | "failed" | "running" | "queued";

export type DemoRun = {
  id: string;
  label: string;
  compared: string;
  status: RunStatus;
  alerts: number;
};

export const DEMO_OVERVIEW = {
  workspace: "Demo civic workspace",
  context: "Demo election cycle",
  retention: "Workspace data is kept until 14 Jan 2027",
  sourcePairs: 1,
  sourceVersions: 2,
  collections: 1,
  unreviewedAlerts: 3,
  source: {
    title: "DEMO Continuous Voter Registration Guidelines",
    issuer: "Demo Issuer",
    jurisdiction: "Nigeria (Demo)",
    oldVersion: "v1",
    newVersion: "v2",
  },
  runs: [
    {
      id: "run-demo-complete",
      label: "Guidelines v1 → v2",
      compared: "12 Dec 2026, 10:32 WAT",
      status: "complete" as const,
      alerts: 3,
    },
    {
      id: "run-demo-partial",
      label: "Guidelines v1 → v2 · retry sample",
      compared: "11 Dec 2026, 16:04 WAT",
      status: "partial" as const,
      alerts: 2,
    },
    {
      id: "run-demo-failed",
      label: "Guidelines v1 → v1 · failure sample",
      compared: "10 Dec 2026, 09:18 WAT",
      status: "failed" as const,
      alerts: 0,
    },
  ] satisfies DemoRun[],
} as const;

