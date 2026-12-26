import type { Database } from "./database";

type Tables = Database["public"]["Tables"];

export type SpaceRow = Tables["pm_spaces"]["Row"];
export type FolderRow = Tables["pm_folders"]["Row"];
export type ListRow = Tables["pm_lists"]["Row"];
export type TagRow = Tables["pm_tags"]["Row"];
export type TaskRow = Tables["pm_tasks"]["Row"];

export type StatusCategory = "todo" | "in_progress" | "blocked" | "done";
export type StatusRow = Omit<Tables["pm_statuses"]["Row"], "category"> & { category: StatusCategory };

export type Person = Pick<Tables["profiles"]["Row"], "id" | "display_name" | "avatar_url">;

export const STATUS_CATEGORIES: { value: StatusCategory; label: string }[] = [
  { value: "todo", label: "Not started" },
  { value: "in_progress", label: "Active" },
  { value: "blocked", label: "Blocked" },
  { value: "done", label: "Done" },
];

export type Priority = "urgent" | "high" | "normal" | "low";

export const PRIORITIES: { value: Priority; label: string; color: string }[] = [
  { value: "urgent", label: "Urgent", color: "#ef4444" },
  { value: "high", label: "High", color: "#f59e0b" },
  { value: "normal", label: "Normal", color: "#3b82f6" },
  { value: "low", label: "Low", color: "#94a3b8" },
];

export interface Attachment {
  id: string;
  file_name: string;
  path: string;
  size_bytes: number;
  created_at: string;
}

/** Task with everything the list, board and detail views need. Subtasks are tasks with a parent_id. */
export interface Task extends Omit<TaskRow, "priority"> {
  priority: Priority | null;
  assignees: Person[];
  tags: TagRow[];
  attachments: Attachment[];
}

/** An assigned task shown outside its list. */
export interface MyTask extends Pick<TaskRow, "id" | "title" | "due_date"> {
  priority: Priority | null;
  status: Pick<StatusRow, "name" | "color">;
  list: { id: string; name: string; space: Pick<SpaceRow, "name" | "color"> };
}

/** What the calendar draws for a task. */
export interface CalendarTask extends Pick<TaskRow, "id" | "title" | "start_date" | "due_date" | "completed_at" | "space_id"> {
  status: Pick<StatusRow, "name" | "color">;
  list: { name: string; space: Pick<SpaceRow, "name" | "color"> };
  assigneeIds: string[];
}

export type Milestone = Tables["pm_milestones"]["Row"] & { space: Pick<SpaceRow, "name" | "color"> | null };

export interface SpaceTree extends SpaceRow {
  folders: FolderRow[];
  lists: ListRow[];
}
