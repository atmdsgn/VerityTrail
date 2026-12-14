import { AppShell } from "@/components/app-shell/AppShell";
import { EvidencePage } from "@/components/evidence/EvidencePage";

export default async function Page({ params }: { params: Promise<{ alertId: string }> }) {
  const { alertId } = await params;
  return <AppShell><EvidencePage alertId={alertId} /></AppShell>;
}

