"use client";

import { useEffect, useRef } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

interface Options {
  table: string;
  /** distinguishes two subscribers to the same table on one page */
  channel: string;
  /** postgres_changes filter, e.g. `task_id=eq.<id>` */
  filter?: string;
  /** the table (probably) changed — refetch */
  onChange: () => void;
}

const POLL_MS = 30_000;

/**
 * Refetch driver for an RLS'd table. The socket must carry the user's JWT
 * BEFORE the channel subscribes, or RLS runs as anon and events are silently
 * dropped. Focus and a slow poll cover dropped sockets.
 */
export function useLiveTable({ table, channel, filter, onChange }: Options) {
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    const db = createClient();
    let live: RealtimeChannel | null = null;
    let disposed = false;

    (async () => {
      const { data } = await db.auth.getSession();
      if (data.session) await db.realtime.setAuth(data.session.access_token);
      if (disposed) return;
      live = db
        .channel(`${channel}:${table}:${filter ?? "all"}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table, ...(filter ? { filter } : {}) },
          () => onChangeRef.current(),
        )
        .subscribe();
    })();

    const { data: auth } = db.auth.onAuthStateChange((_event, session) => {
      if (session) db.realtime.setAuth(session.access_token);
    });

    const refetchIfVisible = () => {
      if (document.visibilityState === "visible") onChangeRef.current();
    };
    document.addEventListener("visibilitychange", refetchIfVisible);
    const interval = setInterval(refetchIfVisible, POLL_MS);

    return () => {
      disposed = true;
      auth.subscription.unsubscribe();
      document.removeEventListener("visibilitychange", refetchIfVisible);
      clearInterval(interval);
      if (live) db.removeChannel(live);
    };
  }, [table, channel, filter]);
}
