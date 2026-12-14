import { AppShell } from "@/components/app-shell/AppShell";
import { ExportPage } from "@/components/export/ExportPage";

export default async function Page({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  return <AppShell><ExportPage runId={runId} /></AppShell>;
}

