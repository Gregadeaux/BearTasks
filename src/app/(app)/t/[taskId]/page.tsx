import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/id";
import { getTask } from "@/services/tasks.service";

/** Permanent link to a task, wherever it currently lives. */
export default async function TaskLinkPage({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  if (!isUuid(taskId)) notFound();
  const task = await getTask(await createClient(), taskId);
  if (!task) notFound();
  redirect(`/l/${task.list_id}?task=${task.id}${task.archived_at ? "&archived=1" : ""}`);
}
