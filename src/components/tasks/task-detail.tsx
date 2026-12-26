"use client";

import { ArrowUpLeft } from "lucide-react";
import type { Task } from "@/types/pm";
import { subtasksOf } from "@/lib/tasks";
import { Button } from "@/components/ui/button";
import { AutosaveText } from "./autosave-text";
import { QuickAdd } from "./quick-add";
import { TaskActions } from "./task-actions";
import { TaskAttachments } from "./task-attachments";
import { TaskComments } from "./task-comments";
import type { TaskDialogProps } from "./task-dialog";
import { TaskFields } from "./task-fields";
import { TaskRow } from "./task-row";

/** Every field saves on its own, so two people editing one task don't overwrite each other. */
export function TaskDetail({ task, list, statuses, allTags, onOpen, onClose }: TaskDialogProps & { task: Task }) {
  const parent = list.tasks.find((t) => t.id === task.parent_id);
  const subtasks = subtasksOf(list.tasks, task.id);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
      <div className="min-w-0 flex-1 space-y-5 p-4 md:overflow-y-auto md:p-6">
        <div className="flex items-center gap-2 pr-8">
          {parent && (
            <Button variant="ghost" size="sm" className="min-w-0 text-muted-foreground" onClick={() => onOpen(parent.id)}>
              <ArrowUpLeft /> <span className="truncate">{parent.title}</span>
            </Button>
          )}
          <span className="flex-1" />
          <TaskActions task={task} list={list} onClose={onClose} />
        </div>

        <AutosaveText
          label="Title"
          required
          maxLength={200}
          value={task.title}
          onSave={(title) => list.update(task.id, { title })}
          className="min-h-0 resize-none border-transparent px-1 text-xl font-semibold shadow-none hover:border-input md:text-xl"
        />
        <TaskFields task={task} list={list} statuses={statuses} allTags={allTags} />
        <AutosaveText
          label="Description"
          placeholder="Add a description"
          value={task.description ?? ""}
          onSave={(description) => list.update(task.id, { description: description || null })}
          className="min-h-24"
        />

        <section>
          <h3 className="mb-1.5 text-sm font-semibold">Subtasks</h3>
          <div className="divide-y rounded-lg border">
            {subtasks.map((sub) => (
              <TaskRow
                key={sub.id}
                task={sub}
                statuses={statuses}
                subtasks={subtasksOf(list.tasks, sub.id)}
                onOpen={() => onOpen(sub.id)}
                onStatus={(status_id) => list.update(sub.id, { status_id })}
              />
            ))}
            {!task.archived_at && (
              <QuickAdd label="Add subtask" placeholder="Add subtask" onAdd={(title) => list.create({ title, parentId: task.id })} />
            )}
          </div>
        </section>
        <TaskAttachments task={task} list={list} />
      </div>
      <TaskComments taskId={task.id} />
    </div>
  );
}
