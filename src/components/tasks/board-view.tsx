"use client";

import { useState } from "react";
import { dropPosition, subtasksOf, tasksInStatus } from "@/lib/tasks";
import { cn } from "@/lib/utils";
import { AvatarStack } from "./avatar-stack";
import type { ViewProps } from "./list-view";
import { QuickAdd } from "./quick-add";
import { StatusMenu } from "./status-menu";
import { DueDate, PriorityFlag, SubtaskCount, TagChips } from "./task-meta";

const MIME = "text/task-id";

/** One column per status. Drag to move or reorder; on phones, use the status dot. */
export function BoardView({ statuses, tasks, allTasks, list, onOpen }: ViewProps) {
  // what a drop would land on: a column, and optionally the card it goes before
  const [over, setOver] = useState<{ statusId: string; beforeId: string | null } | null>(null);

  const drop = (e: React.DragEvent, statusId: string, beforeId: string | null) => {
    e.preventDefault();
    e.stopPropagation();
    setOver(null);
    const task = allTasks.find((t) => t.id === e.dataTransfer.getData(MIME));
    if (!task || task.id === beforeId) return;
    // order against the unfiltered column, so hidden cards keep their place
    const position = dropPosition(tasksInStatus(allTasks, statusId), task.id, beforeId);
    list.update(task.id, task.status_id === statusId ? { position } : { status_id: statusId, position });
  };

  const dragOver = (e: React.DragEvent, statusId: string, beforeId: string | null) => {
    if (!e.dataTransfer.types.includes(MIME)) return;
    e.preventDefault();
    e.stopPropagation();
    if (over?.statusId !== statusId || over.beforeId !== beforeId) setOver({ statusId, beforeId });
  };

  return (
    <div className="-mx-4 flex min-h-0 flex-1 snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2">
      {statuses.map((status) => {
        const column = tasksInStatus(tasks, status.id);
        return (
          <section
            key={status.id}
            aria-label={status.name}
            onDragOver={(e) => dragOver(e, status.id, null)}
            onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(null)}
            onDrop={(e) => drop(e, status.id, null)}
            className={cn(
              "flex w-72 shrink-0 snap-start flex-col self-start rounded-lg bg-muted/50",
              over?.statusId === status.id && "bg-muted",
            )}
          >
            <h2 className="flex items-center gap-2 px-3 py-2 text-sm font-semibold">
              <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: status.color }} />
              <span className="truncate">{status.name}</span>
              <span className="font-normal text-muted-foreground tabular-nums">{column.length}</span>
            </h2>
            <ul className="space-y-2 px-2">
              {column.map((task) => (
                <li
                  key={task.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(MIME, task.id);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragEnd={() => setOver(null)}
                  onDragOver={(e) => dragOver(e, status.id, task.id)}
                  onDrop={(e) => drop(e, status.id, task.id)}
                  className={cn(
                    "rounded-md border bg-card shadow-xs",
                    over?.beforeId === task.id && "ring-2 ring-blue-500",
                  )}
                >
                  <div className="flex items-start">
                    <StatusMenu
                      statuses={statuses}
                      value={task.status_id}
                      onChange={(status_id) => list.update(task.id, { status_id })}
                      label={`Status of ${task.title}`}
                    />
                    <button type="button" onClick={() => onOpen(task.id)} className="min-w-0 flex-1 space-y-2 py-2 pr-3 text-left text-sm">
                      <span className="block break-words">{task.title}</span>
                      <span className="flex flex-wrap items-center gap-1.5 empty:hidden">
                        <TagChips tags={task.tags} />
                        <SubtaskCount subtasks={subtasksOf(allTasks, task.id)} />
                        <PriorityFlag priority={task.priority} />
                        <DueDate due={task.due_date} done={task.completed_at !== null} />
                        <AvatarStack people={task.assignees} />
                      </span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <QuickAdd label={`Add task to ${status.name}`} onAdd={(title) => list.create({ title, statusId: status.id })} />
          </section>
        );
      })}
    </div>
  );
}
