"use client";

import { useRouter } from "next/navigation";
import type { Milestone } from "@/types/pm";
import { MilestoneStrip } from "./milestone-strip";

/** Countdowns outside the calendar; each opens its month. */
export function NextMilestones({ milestones }: { milestones: Milestone[] }) {
  const router = useRouter();
  return <MilestoneStrip milestones={milestones} onSelect={(m) => router.push(`/calendar?month=${m.date.slice(0, 7)}`)} />;
}
