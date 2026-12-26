import { describe, expect, it } from "vitest";
import { countdown, layoutWeek, monthWeeks, onDay, shiftDates, shiftMonth, span, type Dated } from "../calendar";

const item = (id: string, start_date: string | null, due_date: string | null): Dated => ({ id, start_date, due_date });
const WEEK = monthWeeks("2026-08")[2]; // Sun Aug 9 – Sat Aug 15

describe("months", () => {
  it("builds Sunday-first weeks around the month", () => {
    const weeks = monthWeeks("2026-08");
    expect(weeks).toHaveLength(6);
    expect(weeks[0][0]).toBe("2026-07-26");
    expect(weeks[5][6]).toBe("2026-09-05");
    expect(monthWeeks("2026-02")).toHaveLength(4);
  });
  it("steps over year ends", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
  });
  it("has every day once across a clock change", () => {
    const days = monthWeeks("2027-03").flat();
    expect(new Set(days).size).toBe(days.length);
  });
});

describe("span / onDay", () => {
  it("handles one date, two dates, reversed dates and none", () => {
    expect(span(item("a", null, "2026-08-12"))).toEqual({ start: "2026-08-12", end: "2026-08-12" });
    expect(span(item("a", "2026-08-14", "2026-08-10"))).toEqual({ start: "2026-08-10", end: "2026-08-14" });
    expect(span(item("a", null, null))).toBeNull();
  });
  it("covers every day in between", () => {
    const items = [item("bar", "2026-07-30", "2026-08-03"), item("one", null, "2026-08-04")];
    expect(onDay(items, "2026-08-01").map((i) => i.id)).toEqual(["bar"]);
  });
});

describe("layoutWeek", () => {
  it("clips bars that cross the week's edges", () => {
    const { segments } = layoutWeek([item("a", "2026-08-05", "2026-08-20")], WEEK, 3);
    expect(segments).toEqual([{ id: "a", colStart: 0, colEnd: 6, lane: 0, continuesLeft: true, continuesRight: true }]);
  });
  it("stacks overlaps and reuses a freed lane", () => {
    const { segments } = layoutWeek(
      [item("long", "2026-08-09", "2026-08-11"), item("mid", "2026-08-10", "2026-08-12"), item("late", null, "2026-08-13")],
      WEEK, 3,
    );
    expect(Object.fromEntries(segments.map((s) => [s.id, s.lane]))).toEqual({ long: 0, mid: 1, late: 0 });
  });
  it("counts what doesn't fit on each day it covers", () => {
    const { segments, hidden } = layoutWeek([item("a", "2026-08-09", "2026-08-15"), item("b", "2026-08-10", "2026-08-11")], WEEK, 1);
    expect(segments).toHaveLength(1);
    expect(hidden).toEqual([0, 1, 1, 0, 0, 0, 0]);
  });
});

describe("shiftDates", () => {
  it("keeps the length and leaves missing dates missing", () => {
    expect(shiftDates(item("a", "2026-08-10", "2026-08-12"), "2026-08-11", "2026-09-01")).toEqual({
      start_date: "2026-08-31", due_date: "2026-09-02",
    });
    expect(shiftDates(item("a", null, "2026-08-12"), "2026-08-12", "2026-08-10")).toEqual({ due_date: "2026-08-10" });
  });
});

it("counts down", () => {
  expect(countdown("2026-08-12", "2026-08-12")).toBe("today");
  expect(countdown("2026-08-13", "2026-08-12")).toBe("tomorrow");
  expect(countdown("2027-01-09", "2026-12-26")).toBe("in 14d");
});
