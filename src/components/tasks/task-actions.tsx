"use client";

import { useState } from "react";
import { Link2, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import type { SpaceTree, Task } from "@/types/pm";
import { deleteTaskAction, moveTaskAction, setTaskArchivedAction } from "@/app/actions/tasks";
import { createClient } from "@/lib/supabase/client";
import { listSpaceTree } from "@/services/structure.service";
import { useCan } from "@/components/auth/role-context";
import { ConfirmDelete } from "@/components/structure/confirm-delete";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoveDialog } from "./move-dialog";
import type { ListTasks } from "./use-list-tasks";

export function TaskActions({ task, list, onClose }: { task: Task; list: ListTasks; onClose: () => void }) {
  const can = useCan();
  const [confirming, setConfirming] = useState(false);
  const [spaces, setSpaces] = useState<SpaceTree[] | null>(null);

  const copyLink = () =>
    navigator.clipboard.writeText(`${location.origin}/t/${task.id}`).then(
      () => toast.success("Link copied"),
      () => toast.error("Could not copy the link"),
    );

  const pickList = () =>
    listSpaceTree(createClient())
      .then(setSpaces)
      .catch((e: Error) => toast.error(e.message));

  /** Close first: the task is about to leave this list. */
  const leave = (action: Parameters<ListTasks["run"]>[0]) => {
    onClose();
    void list.run(action);
  };

  return (
    <>
      <Button variant="ghost" size="icon-sm" aria-label="Copy link" onClick={copyLink}>
        <Link2 />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Task actions" />}>
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={pickList}>Move to list</DropdownMenuItem>
          {can.destroy && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => leave(() => setTaskArchivedAction(task.id, !task.archived_at))}>
                {task.archived_at ? "Restore" : "Archive"}
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={() => setConfirming(true)}>
                Delete
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <MoveDialog
        spaces={spaces}
        currentListId={task.list_id}
        onPick={(listId) => leave(() => moveTaskAction(task.id, listId))}
        onClose={() => setSpaces(null)}
      />
      <ConfirmDelete
        name={confirming ? task.title : null}
        description="Its subtasks, comments and files are deleted too. This can't be undone."
        onConfirm={() => leave(() => deleteTaskAction(task.id))}
        onClose={() => setConfirming(false)}
      />
    </>
  );
}
