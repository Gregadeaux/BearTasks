"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { StatusRow, Task } from "@/types/pm";
import { subtasksOf, tasksInStatus } from "@/lib/tasks";
import { cn } from "@/lib/utils";
import { QuickAdd } from "./quick-add";
import { TaskRow } from "./task-row";
import type { ListTasks } from "./use-list-tasks";

export interface ViewProps {
  statuses: StatusRow[];
  /** after filters */
  tasks: Task[];
  /** before filters — subtask counts and ordering need all of them */
  allTasks: Task[];
  list: ListTasks;
  onOpen: (taskId: string) => void;
}

/** Tasks grouped by status. */
export function ListView({ statuses, tasks, allTasks, list, onOpen, archived }: ViewProps & { archived: boolean }) {
  // done groups start closed; toggling flips from that default
  const [toggled, setToggled] = useState<Set<string>>(new Set());

  // a subtask matching the filter (or archived on its own) shows as its own row
  const ids = new Set(tasks.map((t) => t.id));
  const filtered = tasks.length !== allTasks.length;
  const rows = tasks.map((t) =>
    t.parent_id && !ids.has(t.parent_id) && (filtered || archived) ? { ...t, parent_id: null } : t,
  );

  if (archived && !tasks.length) return <p className="text-sm text-muted-foreground">No archived tasks.</p>;

  return (
    <div className="space-y-5">
      {statuses.map((status) => {
        const group = tasksInStatus(rows, status.id);
        const open = (status.category !== "done" || archived) !== toggled.has(status.id);
        if (archived && !group.length) return null;
        return (
          <section key={status.id}>
            <h2>
              <button
                type="button"
                aria-expanded={open}
                onClick={() =>
                  setToggled((prev) => {
                    const next = new Set(prev);
                    if (!next.delete(status.id)) next.add(status.id);
                    return next;
                  })
                }
                className="flex items-center gap-2 py-1 text-sm font-semibold"
              >
                <ChevronRight className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-90")} />
                <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: status.color }} />
                {status.name}
                <span className="font-normal text-muted-foreground tabular-nums">{group.length}</span>
              </button>
            </h2>
            {open && (
              <div className="mt-1 divide-y rounded-lg border">
                {group.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    statuses={statuses}
                    subtasks={subtasksOf(allTasks, task.id)}
                    onOpen={() => onOpen(task.id)}
                    onStatus={(status_id) => list.update(task.id, { status_id })}
                  />
                ))}
                {!archived && <QuickAdd label={`Add task to ${status.name}`} onAdd={(title) => list.create({ title, statusId: status.id })} />}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
