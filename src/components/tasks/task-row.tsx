import type { StatusRow, Task } from "@/types/pm";
import { AvatarStack } from "./avatar-stack";
import { StatusMenu } from "./status-menu";
import { DueDate, PriorityFlag, SubtaskCount, TagChips } from "./task-meta";

interface Props {
  task: Task;
  statuses: StatusRow[];
  subtasks: Task[];
  onOpen: () => void;
  onStatus: (statusId: string) => void;
}

export function TaskRow({ task, statuses, subtasks, onOpen, onStatus }: Props) {
  return (
    <div className="flex items-center gap-1 pr-3 pl-1 hover:bg-muted/50">
      <StatusMenu statuses={statuses} value={task.status_id} onChange={onStatus} label={`Status of ${task.title}`} />
      <button type="button" onClick={onOpen} className="flex min-h-10 min-w-0 flex-1 items-center gap-2 text-left text-sm">
        <span className="min-w-0 truncate">{task.title}</span>
        <SubtaskCount subtasks={subtasks} />
        <span className="hidden min-w-0 gap-1 overflow-hidden sm:flex">
          <TagChips tags={task.tags} />
        </span>
        <span className="flex-1" />
        <PriorityFlag priority={task.priority} />
        <DueDate due={task.due_date} done={task.completed_at !== null} />
        <AvatarStack people={task.assignees} />
      </button>
    </div>
  );
}
