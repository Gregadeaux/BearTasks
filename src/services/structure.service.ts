import type { FolderRow, ListRow, SpaceRow, SpaceTree, StatusCategory, StatusRow } from "@/types/pm";
import { endPosition } from "@/lib/tasks";
import { check, checkDeleted, fetchAll, type Client } from "./client";

/** Spaces, folders and lists. */

export async function listSpaceTree(db: Client): Promise<SpaceTree[]> {
  const [spaces, folders, lists] = await Promise.all([
    db.from("pm_spaces").select("*").is("archived_at", null).order("position").order("created_at"),
    db.from("pm_folders").select("*").order("position").order("created_at"),
    db.from("pm_lists").select("*").is("archived_at", null).order("position").order("created_at"),
  ]);
  check(spaces.error ?? folders.error ?? lists.error, "load spaces");
  return spaces.data!.map((space) => ({
    ...space,
    folders: folders.data!.filter((f) => f.space_id === space.id),
    lists: lists.data!.filter((l) => l.space_id === space.id),
  }));
}

export async function getSpace(db: Client, id: string): Promise<SpaceRow | null> {
  const { data, error } = await db.from("pm_spaces").select("*").eq("id", id).maybeSingle();
  check(error, "load space");
  return data;
}

export async function listArchivedSpaces(db: Client): Promise<SpaceRow[]> {
  const { data, error } = await db.from("pm_spaces").select("*").not("archived_at", "is", null).order("name");
  check(error, "load archived spaces");
  return data!;
}

/** Every list in a space, archived ones included. */
export async function listLists(db: Client, spaceId: string): Promise<ListRow[]> {
  const { data, error } = await db.from("pm_lists").select("*").eq("space_id", spaceId).order("position").order("created_at");
  check(error, "load lists");
  return data!;
}

export async function listFolders(db: Client, spaceId: string): Promise<FolderRow[]> {
  const { data, error } = await db.from("pm_folders").select("*").eq("space_id", spaceId).order("position").order("created_at");
  check(error, "load folders");
  return data!;
}

export async function getList(db: Client, id: string) {
  const { data, error } = await db
    .from("pm_lists")
    .select("*, space:pm_spaces!inner(id, name, color)")
    .eq("id", id)
    .maybeSingle();
  check(error, "load list");
  return data;
}

/** list id → open, unarchived, top-level tasks. */
export async function openTaskCounts(db: Client, spaceId: string): Promise<Record<string, number>> {
  const rows = await fetchAll<{ list_id: string }>("count tasks", (from, to) =>
    db
      .from("pm_tasks")
      .select("list_id")
      .eq("space_id", spaceId)
      .is("completed_at", null)
      .is("archived_at", null)
      .is("parent_id", null)
      .order("id")
      .range(from, to),
  );
  const counts: Record<string, number> = {};
  for (const { list_id } of rows) counts[list_id] = (counts[list_id] ?? 0) + 1;
  return counts;
}

export async function createSpace(db: Client, input: { name: string; color: string }): Promise<SpaceRow> {
  const { data: existing } = await db.from("pm_spaces").select("position");
  const { data, error } = await db
    .from("pm_spaces")
    .insert({ name: input.name.trim(), color: input.color, position: endPosition(existing ?? []) })
    .select()
    .single();
  check(error, "create space");
  return data!;
}

export async function createFolder(db: Client, spaceId: string, name: string): Promise<FolderRow> {
  const position = endPosition(await listFolders(db, spaceId));
  const { data, error } = await db.from("pm_folders").insert({ space_id: spaceId, name: name.trim(), position }).select().single();
  check(error, "create folder");
  return data!;
}

export async function createList(
  db: Client,
  input: { spaceId: string; folderId: string | null; name: string },
): Promise<ListRow> {
  const position = endPosition(await listLists(db, input.spaceId));
  const { data, error } = await db
    .from("pm_lists")
    .insert({ space_id: input.spaceId, folder_id: input.folderId, name: input.name.trim(), position })
    .select()
    .single();
  check(error, "create list");
  return data!;
}

export type Container = "pm_spaces" | "pm_folders" | "pm_lists";

export async function rename(db: Client, table: Container, id: string, name: string): Promise<void> {
  const { error } = await db.from(table).update({ name: name.trim() }).eq("id", id);
  check(error, "rename");
}

export async function setSpaceColor(db: Client, id: string, color: string): Promise<void> {
  const { error } = await db.from("pm_spaces").update({ color }).eq("id", id);
  check(error, "change color");
}

export async function moveList(db: Client, id: string, folderId: string | null): Promise<void> {
  const { error } = await db.from("pm_lists").update({ folder_id: folderId }).eq("id", id);
  check(error, "move list");
}

export async function setArchived(db: Client, table: "pm_spaces" | "pm_lists", id: string, archived: boolean) {
  const { error } = await db
    .from(table)
    .update({ archived_at: archived ? new Date().toISOString() : null })
    .eq("id", id);
  check(error, archived ? "archive" : "restore");
}

/** Spaces and lists must be empty (archive instead); a folder's lists move up to the space. */
export async function remove(db: Client, table: Container, id: string): Promise<void> {
  const { data, error } = await db.from(table).delete().eq("id", id).select("id");
  check(error, "delete", { "23503": "It still has something in it. Archive it instead, or empty it first." });
  checkDeleted(data, "delete");
}

/* ---- statuses ---- */

export async function listStatuses(db: Client, spaceId: string): Promise<StatusRow[]> {
  const { data, error } = await db.from("pm_statuses").select("*").eq("space_id", spaceId).order("position").order("id");
  check(error, "load statuses");
  return data as StatusRow[];
}

const DUPLICATE = { "23505": "That space already has a status with this name" };

export async function createStatus(
  db: Client,
  spaceId: string,
  input: { name: string; color: string; category: StatusCategory },
): Promise<void> {
  const statuses = await listStatuses(db, spaceId);
  // unfinished statuses go before the first "done" one, so the board still reads left to right
  const firstDone = input.category === "done" ? -1 : statuses.findIndex((s) => s.category === "done");
  const position =
    firstDone === -1
      ? endPosition(statuses)
      : (statuses[firstDone].position + (statuses[firstDone - 1]?.position ?? statuses[firstDone].position - 2)) / 2;
  const { error } = await db.from("pm_statuses").insert({ ...input, name: input.name.trim(), space_id: spaceId, position });
  check(error, "add status", DUPLICATE);
}

export async function updateStatus(
  db: Client,
  id: string,
  patch: { name?: string; color?: string; position?: number },
): Promise<void> {
  const { error } = await db.from("pm_statuses").update(patch).eq("id", id);
  check(error, "update status", DUPLICATE);
}

export async function deleteStatus(db: Client, spaceId: string, id: string): Promise<void> {
  if ((await listStatuses(db, spaceId)).length <= 1) throw new Error("A space needs at least one status");
  const { data, error } = await db.from("pm_statuses").delete().eq("id", id).select("id");
  check(error, "delete status", { "23503": "Tasks still use this status. Move them first (check archived tasks too)." });
  checkDeleted(data, "delete status");
}
