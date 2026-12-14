import { AppShell } from "@/components/app-shell/AppShell";
import { CollectionDetailPage } from "@/components/collections/CollectionDetailPage";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AppShell><CollectionDetailPage collectionId={id} /></AppShell>;
}
