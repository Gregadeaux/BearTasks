"use client";

import { CheckSquare, Flag } from "lucide-react";
import { PRIORITIES, type Priority, type TagRow, type Task } from "@/types/pm";
import { formatDay } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";

/* Small read-only bits shared by rows, cards and the home page. */

export function PriorityFlag({ priority }: { priority: Priority | null }) {
  const meta = PRIORITIES.find((p) => p.value === priority);
  if (!meta) return null;
  return <Flag className="size-3.5 shrink-0" style={{ color: meta.color, fill: meta.color }} aria-label={`${meta.label} priority`} />;
}

export function DueDate({ due, done = false }: { due: string | null; done?: boolean }) {
  const today = useToday();
  if (!due) return null;
  const overdue = !done && today !== null && due < today;
  return (
    <span className={cn("shrink-0 text-xs tabular-nums", overdue ? "font-medium text-destructive" : "text-muted-foreground")}>
      {overdue && <span className="sr-only">Overdue: </span>}
      {formatDay(due)}
    </span>
  );
}

export function SubtaskCount({ subtasks }: { subtasks: Task[] }) {
  if (!subtasks.length) return null;
  return (
    <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums">
      <CheckSquare className="size-3.5" aria-label="Subtasks" />
      {subtasks.filter((t) => t.completed_at).length}/{subtasks.length}
    </span>
  );
}

export function TagChips({ tags }: { tags: TagRow[] }) {
  return tags.map((tag) => (
    <span key={tag.id} className="truncate rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
      {tag.name}
    </span>
  ));
}
