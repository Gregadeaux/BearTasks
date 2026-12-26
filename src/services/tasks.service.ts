import type { Attachment, CalendarTask, MyTask, Person, Priority, TagRow, Task } from "@/types/pm";
import type { Database } from "@/types/database";
import { endPosition } from "@/lib/tasks";
import { check, checkDeleted, fetchAll, type Client } from "./client";

const TASK_SELECT = `*,
  pm_task_assignees (user:profiles (id, display_name, avatar_url)),
  pm_task_tags (tag:pm_tags (*)),
  attachments:pm_task_attachments (id, file_name, path, size_bytes, created_at)`;

interface RawTask extends Omit<Task, "assignees" | "tags"> {
  pm_task_assignees: { user: Person | null }[];
  pm_task_tags: { tag: TagRow | null }[];
}

function shape({ pm_task_assignees, pm_task_tags, attachments, ...task }: RawTask): Task {
  return {
    ...task,
    assignees: pm_task_assignees
      .flatMap((a) => a.user ?? [])
      .sort((a, b) => a.display_name.localeCompare(b.display_name)),
    tags: pm_task_tags.flatMap((t) => t.tag ?? []).sort((a, b) => a.name.localeCompare(b.name)),
    attachments: ([...attachments] as Attachment[]).sort((a, b) => a.created_at.localeCompare(b.created_at)),
  };
}

/** Every task and subtask in a list — either the live ones or the archive. */
export async function listTasks(db: Client, listId: string, archived = false): Promise<Task[]> {
  const rows = await fetchAll<RawTask>("load tasks", (from, to) => {
    const query = db.from("pm_tasks").select(TASK_SELECT).eq("list_id", listId);
    return (archived ? query.not("archived_at", "is", null) : query.is("archived_at", null))
      .order("position")
      .order("id")
      .range(from, to);
  });
  return rows.map(shape);
}

export async function getTask(db: Client, id: string): Promise<Task | null> {
  const { data, error } = await db.from("pm_tasks").select(TASK_SELECT).eq("id", id).maybeSingle();
  check(error, "load task");
  return data ? shape(data as unknown as RawTask) : null;
}

/** Open tasks assigned to someone, across every active list. */
export async function listMyTasks(db: Client, userId: string): Promise<MyTask[]> {
  return fetchAll<MyTask>("load your tasks", (from, to) =>
    db
      .from("pm_tasks")
      .select(
        `id, title, due_date, priority,
         mine:pm_task_assignees!inner (user_id),
         status:pm_statuses!inner (name, color),
         list:pm_lists!inner (id, name, archived_at, space:pm_spaces!inner (name, color, archived_at))`,
      )
      .eq("mine.user_id", userId)
      .is("completed_at", null)
      .is("archived_at", null)
      .is("list.archived_at", null)
      .is("list.space.archived_at", null)
      .order("due_date", { nullsFirst: false })
      .order("id")
      .range(from, to),
  );
}

const CALENDAR_SELECT = `id, title, start_date, due_date, completed_at, space_id,
  status:pm_statuses!inner (name, color),
  assignees:pm_task_assignees (user_id),
  list:pm_lists!inner (name, archived_at, space:pm_spaces!inner (name, color, archived_at))`;

type RawCalendarTask = Omit<CalendarTask, "assigneeIds"> & { assignees: { user_id: string }[] };

/** Tasks touching a range of days, plus open ones with no date yet, from every active list. */
export async function listCalendarTasks(db: Client, first: string, last: string): Promise<CalendarTask[]> {
  const base = () =>
    db
      .from("pm_tasks")
      .select(CALENDAR_SELECT)
      .is("archived_at", null)
      .is("list.archived_at", null)
      .is("list.space.archived_at", null);
  const [dated, undated] = await Promise.all([
    fetchAll<RawCalendarTask>("load calendar", (from, to) =>
      base()
        // either date may be missing: it then counts as the other one
        .or(`start_date.lte.${last},and(start_date.is.null,due_date.lte.${last})`)
        .or(`due_date.gte.${first},and(due_date.is.null,start_date.gte.${first})`)
        .order("id")
        .range(from, to),
    ),
    fetchAll<RawCalendarTask>("load calendar", (from, to) =>
      base()
        .is("start_date", null)
        .is("due_date", null)
        .is("completed_at", null)
        .is("parent_id", null)
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, to),
    ),
  ]);
  return [...dated, ...undated].map(({ assignees, ...task }) => ({ ...task, assigneeIds: assignees.map((a) => a.user_id) }));
}

export interface NewTask {
  listId: string;
  title: string;
  statusId?: string;
  parentId?: string;
  /** left out: goes last */
  position?: number;
  dueDate?: string;
}

async function lastPosition(db: Client, listId: string): Promise<number> {
  const { data, error } = await db
    .from("pm_tasks").select("position").eq("list_id", listId).order("position", { ascending: false }).limit(1);
  check(error, "create task");
  return endPosition(data!);
}

export async function createTask(db: Client, input: NewTask): Promise<Task> {
  // space_id and a default status_id are filled in by a trigger, which the
  // generated types can't know about
  const row = {
    list_id: input.listId,
    title: input.title.trim(),
    parent_id: input.parentId ?? null,
    position: input.position ?? (await lastPosition(db, input.listId)),
    due_date: input.dueDate ?? null,
    ...(input.statusId ? { status_id: input.statusId } : {}),
  } as Database["public"]["Tables"]["pm_tasks"]["Insert"];
  const { data, error } = await db.from("pm_tasks").insert(row).select(TASK_SELECT).single();
  check(error, "create task");
  return shape(data as unknown as RawTask);
}

export interface TaskPatch {
  title?: string;
  description?: string | null;
  status_id?: string;
  priority?: Priority | null;
  start_date?: string | null;
  due_date?: string | null;
  position?: number;
}

export async function updateTask(db: Client, id: string, patch: TaskPatch): Promise<void> {
  const { data, error } = await db.from("pm_tasks").update(patch).eq("id", id).select("id");
  check(error, "save task");
  if (!data!.length) throw new Error("This task no longer exists");
}

/** Subtasks follow by FK cascade; statuses map to the new space's by trigger. */
export async function moveTask(db: Client, id: string, listId: string): Promise<void> {
  const { error } = await db.from("pm_tasks").update({ list_id: listId, parent_id: null }).eq("id", id);
  check(error, "move task");
}

/** Assignee and tag rows aren't live tables; bumping the task tells other viewers. */
async function touch(db: Client, id: string) {
  await db.from("pm_tasks").update({ updated_at: new Date().toISOString() }).eq("id", id);
}

/** Add or remove one person, so two people editing at once don't undo each other. */
export async function setAssignee(db: Client, taskId: string, userId: string, assigned: boolean) {
  const { error } = assigned
    ? await db.from("pm_task_assignees").upsert({ task_id: taskId, user_id: userId }, { ignoreDuplicates: true })
    : await db.from("pm_task_assignees").delete().eq("task_id", taskId).eq("user_id", userId);
  check(error, "update assignees");
  await touch(db, taskId);
}

export async function listTags(db: Client): Promise<TagRow[]> {
  const { data, error } = await db.from("pm_tags").select("*").order("name");
  check(error, "load tags");
  return data!;
}

/** Tags are shared by the whole team and created on first use. */
export async function addTag(db: Client, taskId: string, rawName: string) {
  const name = rawName.trim().toLowerCase();
  const { error: tagError } = await db.from("pm_tags").upsert({ name }, { onConflict: "name", ignoreDuplicates: true });
  check(tagError, "add tag");
  const { data: tag, error } = await db.from("pm_tags").select("id").eq("name", name).single();
  check(error, "add tag");
  const { error: linkError } = await db
    .from("pm_task_tags")
    .upsert({ task_id: taskId, tag_id: tag!.id }, { ignoreDuplicates: true });
  check(linkError, "add tag");
  await touch(db, taskId);
}

export async function removeTag(db: Client, taskId: string, tagId: string) {
  const { error } = await db.from("pm_task_tags").delete().eq("task_id", taskId).eq("tag_id", tagId);
  check(error, "remove tag");
  await touch(db, taskId);
}

/** The task plus every subtask below it. */
export async function withDescendants(db: Client, id: string): Promise<string[]> {
  const ids = [id];
  let level = [id];
  while (level.length) {
    const parents = level;
    const rows = await fetchAll<{ id: string }>("load subtasks", (from, to) =>
      db.from("pm_tasks").select("id").in("parent_id", parents).order("id").range(from, to),
    );
    level = rows.map((r) => r.id);
    ids.push(...level);
  }
  return ids;
}

export async function setTaskArchived(db: Client, id: string, archived: boolean) {
  const { error } = await db
    .from("pm_tasks")
    .update({ archived_at: archived ? new Date().toISOString() : null })
    .in("id", await withDescendants(db, id));
  check(error, archived ? "archive task" : "restore task");
}

export async function deleteTask(db: Client, id: string) {
  const { data, error } = await db.from("pm_tasks").delete().eq("id", id).select("id");
  check(error, "delete task");
  checkDeleted(data, "delete task");
}
