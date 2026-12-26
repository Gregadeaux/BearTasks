"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { addCommentAction, deleteCommentAction } from "@/app/actions/tasks";
import { createClient } from "@/lib/supabase/client";
import { initials } from "@/lib/format";
import { unwrap } from "@/lib/result";
import { useLiveTable } from "@/lib/use-live-table";
import { listComments, type Comment } from "@/services/comments.service";
import { useCan } from "@/components/auth/role-context";
import { useTeam } from "@/components/auth/team-context";
import { CommentBody } from "@/components/comments/comment-body";
import { MentionComposer } from "@/components/comments/mention-composer";
import { LocalTime } from "@/components/layout/local-time";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function TaskComments({ taskId }: { taskId: string }) {
  const can = useCan();
  const { userId, team } = useTeam();
  const [comments, setComments] = useState<Comment[] | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const refetch = useCallback(
    () => listComments(createClient(), taskId).then(setComments).catch(console.error),
    [taskId],
  );
  useEffect(() => {
    refetch();
  }, [refetch]);
  useLiveTable({ table: "pm_task_comments", channel: "task", filter: `task_id=eq.${taskId}`, onChange: refetch });

  const count = comments?.length ?? 0;
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [count]);

  const post = async (body: string) => {
    try {
      await unwrap(addCommentAction(taskId, body));
      await refetch();
      return true;
    } catch (e) {
      toast.error((e as Error).message);
      return false;
    }
  };

  const remove = async (id: string) => {
    try {
      await unwrap(deleteCommentAction(id));
    } catch (e) {
      toast.error((e as Error).message);
    }
    refetch();
  };

  return (
    <aside className="flex shrink-0 flex-col border-t bg-muted/30 md:w-80 md:border-t-0 md:border-l">
      <h3 className="border-b px-4 py-3 text-sm font-semibold">Comments</h3>
      <div ref={scroller} className="flex-1 space-y-4 p-4 md:overflow-y-auto">
        {comments?.length === 0 && <p className="text-sm text-muted-foreground">No comments yet.</p>}
        {comments?.map((c) => (
          <div key={c.id} className="flex gap-2">
            <Avatar size="sm">
              {c.author?.avatar_url && <AvatarImage src={c.author.avatar_url} alt="" referrerPolicy="no-referrer" />}
              <AvatarFallback>{initials(c.author?.display_name ?? "?")}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs">
                <span className="truncate font-medium">{c.author?.display_name ?? "Former member"}</span>
                <LocalTime iso={c.created_at} className="shrink-0 text-muted-foreground" />
                {(c.author_id === userId || can.destroy) && (
                  <button
                    type="button"
                    aria-label="Delete comment"
                    onClick={() => remove(c.id)}
                    className="ml-auto rounded p-1 text-muted-foreground hover:text-destructive"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
              <CommentBody body={c.body} />
            </div>
          </div>
        ))}
      </div>
      <div className="border-t p-3">
        <MentionComposer team={team} onSubmit={post} />
      </div>
    </aside>
  );
}
