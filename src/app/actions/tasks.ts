"use server";

import { requireLead, requireUser } from "@/lib/supabase/guards";
import { commentPreview, mentionedUserIds } from "@/lib/mentions";
import { toResult } from "@/lib/result";
import * as tasks from "@/services/tasks.service";
import type { NewTask, TaskPatch } from "@/services/tasks.service";
import * as attachments from "@/services/attachments.service";
import * as comments from "@/services/comments.service";
import { notify } from "@/services/inbox.service";

/* Views refetch through useListTasks, so nothing here revalidates a path. */

export async function createTaskAction(input: NewTask) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    return tasks.createTask(supabase, input);
  });
}

export async function updateTaskAction(id: string, patch: TaskPatch) {
  return toResult(async () => {
    const { supabase, user } = await requireUser();
    const before = patch.status_id ? await tasks.getTask(supabase, id) : null;
    await tasks.updateTask(supabase, id, patch);
    if (before && !before.completed_at) {
      const after = await tasks.getTask(supabase, id);
      if (after?.completed_at) {
        await notify(supabase, user.id, [after.created_by], {
          taskId: id,
          kind: "status_changed",
          title: "Task finished",
          body: after.title,
        });
      }
    }
  });
}

export async function moveTaskAction(id: string, listId: string) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    await tasks.moveTask(supabase, id, listId);
  });
}

export async function setAssigneeAction(taskId: string, userId: string, assigned: boolean) {
  return toResult(async () => {
    const { supabase, user } = await requireUser();
    await tasks.setAssignee(supabase, taskId, userId, assigned);
    if (assigned) {
      const task = await tasks.getTask(supabase, taskId);
      await notify(supabase, user.id, [userId], {
        taskId,
        kind: "assigned",
        title: "Assigned to you",
        body: task?.title ?? "A task",
      });
    }
  });
}

export async function addTagAction(taskId: string, name: string) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    await tasks.addTag(supabase, taskId, name);
  });
}

export async function removeTagAction(taskId: string, tagId: string) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    await tasks.removeTag(supabase, taskId, tagId);
  });
}

export async function setTaskArchivedAction(id: string, archived: boolean) {
  return toResult(async () => {
    const { supabase } = await requireLead();
    await tasks.setTaskArchived(supabase, id, archived);
  });
}

export async function deleteTaskAction(id: string) {
  return toResult(async () => {
    const { supabase } = await requireLead();
    const paths = await attachments.attachmentPaths(supabase, await tasks.withDescendants(supabase, id));
    await tasks.deleteTask(supabase, id);
    await attachments.removeFiles(supabase, paths);
  });
}

export async function deleteAttachmentAction(id: string) {
  return toResult(async () => {
    const { supabase } = await requireLead();
    await attachments.deleteAttachment(supabase, id);
  });
}

export async function addCommentAction(taskId: string, body: string) {
  return toResult(async () => {
    const { supabase, user } = await requireUser();
    const comment = await comments.createComment(supabase, taskId, body);
    const task = await tasks.getTask(supabase, taskId);
    if (task) {
      const mentioned = mentionedUserIds(body);
      const following = [task.created_by, ...task.assignees.map((a) => a.id)];
      const text = `${comment.author?.display_name ?? "Someone"}: ${commentPreview(body)}`;
      await notify(supabase, user.id, mentioned, {
        taskId, kind: "mention", title: `Mentioned on ${task.title}`, body: text,
      });
      await notify(supabase, user.id, following.filter((id) => !id || !mentioned.includes(id)), {
        taskId, kind: "comment", title: `Comment on ${task.title}`, body: text,
      });
    }
    return comment;
  });
}

/** Author, lead or admin — RLS decides. */
export async function deleteCommentAction(id: string) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    await comments.deleteComment(supabase, id);
  });
}
