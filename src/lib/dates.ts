import { addDays, format, parseISO } from "date-fns";

/* Due dates are plain yyyy-MM-dd strings end to end — never shifted by a timezone. */

export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

/** `"2026-08-14"` → `"Aug 14"` */
export function formatDay(iso: string): string {
  return format(parseISO(iso), "MMM d");
}

export function toDate(iso: string | null): Date | undefined {
  return iso ? parseISO(iso) : undefined;
}

export function toISODate(date: Date | undefined): string | null {
  return date ? format(date, "yyyy-MM-dd") : null;
}

export type DueBucket = "overdue" | "today" | "week" | "later" | "none";

export const DUE_BUCKETS: { key: DueBucket; label: string }[] = [
  { key: "overdue", label: "Overdue" },
  { key: "today", label: "Today" },
  { key: "week", label: "Next 7 days" },
  { key: "later", label: "Later" },
  { key: "none", label: "No due date" },
];

export function dueBucket(due: string | null, today: string): DueBucket {
  if (!due) return "none";
  if (due < today) return "overdue";
  if (due === today) return "today";
  return due <= format(addDays(parseISO(today), 7), "yyyy-MM-dd") ? "week" : "later";
}
