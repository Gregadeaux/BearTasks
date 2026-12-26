"use client";

import { Plus, UserPlus } from "lucide-react";
import { PRIORITIES, type Priority, type StatusRow, type TagRow, type Task } from "@/types/pm";
import { setAssigneeAction } from "@/app/actions/tasks";
import { AvatarStack } from "./avatar-stack";
import { AssigneePicker } from "./assignee-picker";
import { DateField } from "./date-field";
import { StatusMenu } from "./status-menu";
import { TagField } from "./tag-field";
import type { ListTasks } from "./use-list-tasks";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const NONE = "none";
const PRIORITY_ITEMS = [{ value: NONE, label: "None" }, ...PRIORITIES];

interface Props {
  task: Task;
  list: ListTasks;
  statuses: StatusRow[];
  allTags: TagRow[];
}

export function TaskFields({ task, list, statuses, allTags }: Props) {
  return (
    <dl className="grid grid-cols-[6rem_1fr] items-center gap-x-3 gap-y-2 text-sm [&_dt]:text-muted-foreground">
      <dt>Status</dt>
      <dd>
        <StatusMenu
          showName
          label="Status"
          statuses={statuses}
          value={task.status_id}
          onChange={(status_id) => list.update(task.id, { status_id })}
        />
      </dd>
      <dt>Assignees</dt>
      <dd>
        <AssigneePicker
          selected={task.assignees.map((a) => a.id)}
          onToggle={(id, on) => list.run(() => setAssigneeAction(task.id, id, on))}
        >
          {task.assignees.length ? (
            <>
              <AvatarStack people={task.assignees} /> <Plus />
            </>
          ) : (
            <>
              <UserPlus /> Assign
            </>
          )}
        </AssigneePicker>
      </dd>
      <dt>Dates</dt>
      <dd className="flex flex-wrap items-center gap-1">
        <DateField
          label="Start date"
          value={task.start_date}
          max={task.due_date}
          onChange={(start_date) => list.update(task.id, { start_date })}
        />
        <DateField
          label="Due date"
          value={task.due_date}
          min={task.start_date}
          onChange={(due_date) => list.update(task.id, { due_date })}
        />
      </dd>
      <dt>Priority</dt>
      <dd>
        <Select
          value={task.priority ?? NONE}
          items={PRIORITY_ITEMS}
          onValueChange={(v) => list.update(task.id, { priority: !v || v === NONE ? null : (v as Priority) })}
        >
          <SelectTrigger aria-label="Priority" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PRIORITY_ITEMS.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </dd>
      <dt>Tags</dt>
      <dd>
        <TagField task={task} list={list} allTags={allTags} />
      </dd>
    </dl>
  );
}
