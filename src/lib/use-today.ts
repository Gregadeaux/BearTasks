"use client";

import { useSyncExternalStore } from "react";
import { todayISO } from "./dates";

const never = () => () => {};

/** The viewer's local day; null while server-rendering, where "today" may be a different day. */
export function useToday(): string | null {
  return useSyncExternalStore(never, todayISO, () => null);
}
