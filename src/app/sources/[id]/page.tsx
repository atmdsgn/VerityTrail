import { AppShell } from "@/components/app-shell/AppShell";
import { SourceDetailPage } from "@/components/sources/SourceDetailPage";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AppShell><SourceDetailPage sourceId={id} /></AppShell>;
}
