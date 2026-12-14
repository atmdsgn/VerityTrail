import { AppShell } from "@/components/app-shell/AppShell";
import { InboxPage } from "@/components/runs/InboxPage";

export default async function Page({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  return <AppShell><InboxPage runId={runId} /></AppShell>;
}

