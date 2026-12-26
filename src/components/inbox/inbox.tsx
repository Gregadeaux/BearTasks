"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useLiveTable } from "@/lib/use-live-table";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { listNotifications, markRead, type Notification } from "@/services/inbox.service";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LocalTime } from "@/components/layout/local-time";

export function Inbox({ initial }: { initial: Notification[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const unread = items.some((n) => !n.read_at);

  const refetch = useCallback(() => {
    listNotifications(createClient()).then(setItems).catch(console.error);
  }, []);
  useLiveTable({ table: "pm_notifications", channel: "inbox", onChange: refetch });

  // RLS limits this to your own notifications, so it needs no server action
  const read = (id: string | null) => {
    const now = new Date().toISOString();
    setItems((all) => all.map((n) => ((!id || n.id === id) && !n.read_at ? { ...n, read_at: now } : n)));
    markRead(createClient(), id).catch(() => {
      toast.error("Could not mark as read");
      refetch();
    });
  };

  const open = (n: Notification) => {
    if (!n.read_at) read(n.id);
    if (n.task_id) router.push(`/t/${n.task_id}`);
  };

  if (!items.length) {
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        Nothing yet. Assignments, mentions and comments show up here.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {unread && (
        <Button variant="outline" size="sm" onClick={() => read(null)}>
          <CheckCheck /> Mark all read
        </Button>
      )}
      <ul className="divide-y rounded-lg border">
        {items.map((n) => (
          <li key={n.id}>
            <button type="button" onClick={() => open(n)} className="flex w-full items-start gap-3 p-3 text-left hover:bg-muted/50">
              <Avatar size="sm">
                {n.actor?.avatar_url && <AvatarImage src={n.actor.avatar_url} alt="" referrerPolicy="no-referrer" />}
                <AvatarFallback>{initials(n.actor?.display_name ?? "?")}</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate text-sm", !n.read_at && "font-semibold")}>{n.title}</span>
                <span className="block truncate text-sm text-muted-foreground">{n.body}</span>
              </span>
              <LocalTime iso={n.created_at} className="shrink-0 text-xs text-muted-foreground" />
              {!n.read_at && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-500" aria-label="Unread" />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
