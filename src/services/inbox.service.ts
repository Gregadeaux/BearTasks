import type { Person } from "@/types/pm";
import { check, type Client } from "./client";

export type NotificationKind = "assigned" | "mention" | "comment" | "status_changed" | "due_soon";

export interface Notification {
  id: string;
  task_id: string | null;
  kind: string;
  title: string;
  body: string;
  read_at: string | null;
  created_at: string;
  actor: Person | null;
}

/**
 * Tell people something happened. Never notifies the actor, and never throws:
 * the work that triggered it is already saved.
 */
export async function notify(
  db: Client,
  actorId: string,
  userIds: (string | null)[],
  input: { taskId: string; kind: NotificationKind; title: string; body: string },
): Promise<void> {
  const targets = [...new Set(userIds)].filter((id): id is string => !!id && id !== actorId);
  if (!targets.length) return;
  const { error } = await db.from("pm_notifications").insert(
    targets.map((user_id) => ({
      user_id,
      actor_id: actorId,
      task_id: input.taskId,
      kind: input.kind,
      title: input.title,
      body: input.body,
    })),
  );
  if (error) console.error("Could not notify", error.message);
}

/** RLS scopes every query here to the signed-in user. */
export async function listNotifications(db: Client): Promise<Notification[]> {
  const { data, error } = await db
    .from("pm_notifications")
    .select(
      `id, task_id, kind, title, body, read_at, created_at,
       actor:profiles!pm_notifications_actor_id_fkey (id, display_name, avatar_url)`,
    )
    .order("created_at", { ascending: false })
    .limit(50);
  check(error, "load inbox");
  return data!;
}

export async function unreadCount(db: Client): Promise<number> {
  const { count, error } = await db
    .from("pm_notifications")
    .select("id", { count: "exact", head: true })
    .is("read_at", null);
  check(error, "load inbox");
  return count ?? 0;
}

/** One notification, or all of them when id is null. */
export async function markRead(db: Client, id: string | null): Promise<void> {
  const query = db.from("pm_notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
  const { error } = await (id ? query.eq("id", id) : query);
  check(error, "mark as read");
}
