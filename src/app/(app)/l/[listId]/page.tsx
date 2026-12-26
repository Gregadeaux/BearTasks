import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/id";
import { getList, listStatuses } from "@/services/structure.service";
import { listTags, listTasks } from "@/services/tasks.service";
import { PageHeader } from "@/components/layout/page-header";
import { ListWorkspace } from "@/components/tasks/list-workspace";

export const metadata = { title: "List" };

export default async function ListPage({ params }: { params: Promise<{ listId: string }> }) {
  const { listId } = await params;
  if (!isUuid(listId)) notFound();
  const db = await createClient();
  const list = await getList(db, listId);
  if (!list) notFound();
  const [statuses, tasks, tags] = await Promise.all([
    listStatuses(db, list.space_id),
    listTasks(db, listId),
    listTags(db),
  ]);

  return (
    <>
      <PageHeader title={list.name} parent={{ label: list.space.name, href: `/s/${list.space_id}` }} />
      {/* keyed so switching lists never shows the previous list's tasks */}
      <ListWorkspace key={listId} listId={listId} statuses={statuses} initialTasks={tasks} allTags={tags} />
    </>
  );
}
