import {
  addDays, differenceInCalendarDays, eachDayOfInterval, endOfMonth, endOfWeek, format, parseISO, startOfMonth, startOfWeek,
} from "date-fns";

/* Month-grid maths on plain yyyy-MM-dd strings, which compare correctly as strings. */

export interface Dated {
  id: string;
  start_date: string | null;
  due_date: string | null;
}

/** One item's slice of a single week row; columns are 0-6 inclusive. */
export interface Segment {
  id: string;
  colStart: number;
  colEnd: number;
  lane: number;
  /** runs on from the previous / into the next week */
  continuesLeft: boolean;
  continuesRight: boolean;
}

export interface WeekLayout {
  segments: Segment[];
  /** per column: how many items did not fit */
  hidden: number[];
}

export const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

const iso = (date: Date) => format(date, "yyyy-MM-dd");

export function shiftDay(day: string, by: number): string {
  return iso(addDays(parseISO(day), by));
}

/** `("2026-12", 1)` → `"2027-01"` */
export function shiftMonth(month: string, by: number): string {
  const [year, m] = month.split("-").map(Number);
  return format(new Date(year, m - 1 + by, 1), "yyyy-MM");
}

/** Sunday-first weeks covering a whole yyyy-MM month. */
export function monthWeeks(month: string): string[][] {
  const first = startOfMonth(parseISO(`${month}-01`));
  const days = eachDayOfInterval({ start: startOfWeek(first), end: endOfWeek(endOfMonth(first)) }).map(iso);
  return Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));
}

/** The inclusive days an item covers; null without dates. A reversed pair is read the right way round. */
export function span(item: Dated): { start: string; end: string } | null {
  const a = item.start_date ?? item.due_date;
  const b = item.due_date ?? item.start_date;
  if (!a || !b) return null;
  return a <= b ? { start: a, end: b } : { start: b, end: a };
}

export function onDay<T extends Dated>(items: T[], day: string): T[] {
  return items.filter((item) => {
    const s = span(item);
    return s !== null && s.start <= day && day <= s.end;
  });
}

/** Clip every item to the week, then put each in the first free lane; the rest count as hidden. */
export function layoutWeek(items: Dated[], days: string[], maxLanes: number): WeekLayout {
  const last = days.length - 1;
  const clipped = items
    .flatMap((item) => {
      const s = span(item);
      if (!s || s.start > days[last] || s.end < days[0]) return [];
      const from = days.indexOf(s.start);
      const to = days.indexOf(s.end);
      return {
        id: item.id,
        colStart: from === -1 ? 0 : from,
        colEnd: to === -1 ? last : to,
        continuesLeft: from === -1,
        continuesRight: to === -1,
      };
    })
    .sort((a, b) => a.colStart - b.colStart || b.colEnd - a.colEnd || a.id.localeCompare(b.id));

  const segments: Segment[] = [];
  const hidden = days.map(() => 0);
  const laneEnds: number[] = [];
  for (const item of clipped) {
    let lane = laneEnds.findIndex((end) => end < item.colStart);
    if (lane === -1) lane = laneEnds.length;
    if (lane >= maxLanes) {
      for (let col = item.colStart; col <= item.colEnd; col++) hidden[col]++;
      continue;
    }
    laneEnds[lane] = item.colEnd;
    segments.push({ ...item, lane });
  }
  return { segments, hidden };
}

/** Dragging from one day to another shifts every date the item has, so its length is kept. */
export function shiftDates(item: Dated, from: string, to: string): Partial<Pick<Dated, "start_date" | "due_date">> {
  const by = differenceInCalendarDays(parseISO(to), parseISO(from));
  return {
    ...(item.start_date ? { start_date: shiftDay(item.start_date, by) } : {}),
    ...(item.due_date ? { due_date: shiftDay(item.due_date, by) } : {}),
  };
}

export function countdown(day: string, today: string): string {
  const days = differenceInCalendarDays(parseISO(day), parseISO(today));
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  return `in ${days}d`;
}
