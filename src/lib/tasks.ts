import type { Task } from "@/types/pm";

export interface TaskFilters {
  query: string;
  assigneeId: string | null;
}

const STEP = 1024;

const byPosition = (a: Task, b: Task) =>
  a.position - b.position || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id);

/** Top-level tasks in one status, in manual order. */
export function tasksInStatus(tasks: Task[], statusId: string): Task[] {
  return tasks.filter((t) => t.parent_id === null && t.status_id === statusId).sort(byPosition);
}

export function subtasksOf(tasks: Task[], parentId: string): Task[] {
  return tasks.filter((t) => t.parent_id === parentId).sort(byPosition);
}

export function filterTasks(tasks: Task[], { query, assigneeId }: TaskFilters): Task[] {
  const q = query.trim().toLowerCase();
  return tasks.filter(
    (t) =>
      (!q ||
        t.title.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.name.includes(q))) &&
      (!assigneeId || t.assignees.some((a) => a.id === assigneeId)),
  );
}

/** Position after the last item. */
export function endPosition(items: { position: number }[]): number {
  return items.reduce((max, i) => Math.max(max, i.position), 0) + STEP;
}

/**
 * Position that puts `movingId` just before `beforeId` (or last when null)
 * in an already-sorted column.
 */
export function dropPosition(column: Task[], movingId: string, beforeId: string | null): number {
  const rest = column.filter((t) => t.id !== movingId);
  const index = beforeId ? rest.findIndex((t) => t.id === beforeId) : -1;
  if (index === -1) return endPosition(rest);
  const after = rest[index].position;
  return index === 0 ? after - STEP : (rest[index - 1].position + after) / 2;
}
