import type { Person } from "@/types/pm";
import { check, checkDeleted, type Client } from "./client";

const COMMENT_SELECT = "id, task_id, author_id, body, created_at, author:profiles (id, display_name, avatar_url)";

export interface Comment {
  id: string;
  task_id: string;
  author_id: string | null;
  body: string;
  created_at: string;
  author: Person | null;
}

export async function listComments(db: Client, taskId: string): Promise<Comment[]> {
  const { data, error } = await db
    .from("pm_task_comments")
    .select(COMMENT_SELECT)
    .eq("task_id", taskId)
    .order("created_at");
  check(error, "load comments");
  return data!;
}

export async function createComment(db: Client, taskId: string, body: string): Promise<Comment> {
  const { data, error } = await db
    .from("pm_task_comments")
    .insert({ task_id: taskId, body: body.trim() })
    .select(COMMENT_SELECT)
    .single();
  check(error, "post comment");
  return data!;
}

export async function deleteComment(db: Client, id: string): Promise<void> {
  const { data, error } = await db.from("pm_task_comments").delete().eq("id", id).select("id");
  check(error, "delete comment");
  checkDeleted(data, "delete comment");
}
