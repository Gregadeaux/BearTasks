import { randomId } from "@/lib/id";
import { check, checkDeleted, type Client } from "./client";

const BUCKET = "pm-files";

/** Browser → storage directly, so big files never pass through the app server. */
export async function uploadAttachment(db: Client, taskId: string, file: File): Promise<void> {
  const safe = file.name.replace(/[^A-Za-z0-9._-]/g, "_").slice(-120) || "file";
  const path = `${taskId}/${randomId()}/${safe}`;
  const { error } = await db.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type || "application/octet-stream" });
  check(error, `upload ${file.name}`);
  const { error: rowError } = await db
    .from("pm_task_attachments")
    .insert({ task_id: taskId, file_name: file.name.slice(-255), path, size_bytes: file.size });
  check(rowError, `attach ${file.name}`);
}

export async function downloadUrl(db: Client, path: string, fileName: string): Promise<string> {
  const { data, error } = await db.storage.from(BUCKET).createSignedUrl(path, 3600, { download: fileName });
  check(error, "open file");
  return data!.signedUrl;
}

export async function deleteAttachment(db: Client, id: string): Promise<void> {
  const { data, error } = await db.from("pm_task_attachments").delete().eq("id", id).select("path");
  check(error, "delete file");
  checkDeleted(data, "delete file");
  await removeFiles(db, data!.map((r) => r.path));
}

export async function attachmentPaths(db: Client, taskIds: string[]): Promise<string[]> {
  const { data, error } = await db.from("pm_task_attachments").select("path").in("task_id", taskIds);
  check(error, "load files");
  return data!.map((r) => r.path);
}

/** Best effort: a leftover file is harmless, failing the delete isn't. */
export async function removeFiles(db: Client, paths: string[]): Promise<void> {
  if (!paths.length) return;
  const { error } = await db.storage.from(BUCKET).remove(paths);
  if (error) console.error("Could not remove files", error.message);
}
