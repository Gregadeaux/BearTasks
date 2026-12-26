"use client";

import { useSyncExternalStore } from "react";
import { formatDateTime } from "@/lib/format";

const never = () => () => {};

/** Timestamp in the viewer's timezone (blank until hydrated — the server doesn't know it). */
export function LocalTime({ iso, className }: { iso: string; className?: string }) {
  const text = useSyncExternalStore(never, () => formatDateTime(iso), () => "");
  return (
    <time dateTime={iso} className={className}>
      {text}
    </time>
  );
}
