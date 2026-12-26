import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/id";
import { getSpace, listFolders, listLists, listStatuses, openTaskCounts } from "@/services/structure.service";
import { PageHeader } from "@/components/layout/page-header";
import { SpaceLists } from "@/components/structure/space-lists";
import { SpaceSettings } from "@/components/structure/space-settings";
import { StatusEditor } from "@/components/structure/status-editor";

export const metadata = { title: "Space" };

export default async function SpacePage({ params }: { params: Promise<{ spaceId: string }> }) {
  const { spaceId } = await params;
  if (!isUuid(spaceId)) notFound();
  const db = await createClient();
  const space = await getSpace(db, spaceId);
  if (!space) notFound();
  const [folders, lists, statuses, counts] = await Promise.all([
    listFolders(db, spaceId),
    listLists(db, spaceId),
    listStatuses(db, spaceId),
    openTaskCounts(db, spaceId),
  ]);

  return (
    <>
      <PageHeader title={space.name} />
      <main className="mx-auto w-full max-w-3xl space-y-8 p-4">
        <SpaceLists spaceId={spaceId} folders={folders} lists={lists} counts={counts} />
        <StatusEditor spaceId={spaceId} statuses={statuses} />
        <SpaceSettings space={space} />
      </main>
    </>
  );
}
