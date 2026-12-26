"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLiveTable } from "@/lib/use-live-table";
import { unreadCount } from "@/services/inbox.service";

export function useUnread(): number {
  const [count, setCount] = useState(0);
  const refetch = useCallback(() => {
    unreadCount(createClient()).then(setCount).catch(console.error);
  }, []);
  useEffect(refetch, [refetch]);
  useLiveTable({ table: "pm_notifications", channel: "unread", onChange: refetch });
  return count;
}
