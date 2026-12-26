"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { unwrap, type Result } from "@/lib/result";

/** Run a structure action; failures become a toast, success refreshes via the action. */
export function useStructureAction() {
  const [pending, startTransition] = useTransition();
  const run = (action: () => Promise<Result<unknown>>, onDone?: () => void) =>
    startTransition(async () => {
      try {
        await unwrap(action());
        onDone?.();
      } catch (e) {
        toast.error((e as Error).message);
      }
    });
  return { run, pending };
}
