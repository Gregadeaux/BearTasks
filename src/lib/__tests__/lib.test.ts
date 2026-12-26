import { describe, expect, it } from "vitest";
import type { Task } from "@/types/pm";
import { dueBucket } from "../dates";
import { activeMentionQuery, commentPreview, mentionedUserIds, serializeMentions } from "../mentions";
import { dropPosition, filterTasks, tasksInStatus } from "../tasks";

const task = (id: string, position: number, extra: Partial<Task> = {}) =>
  ({ id, position, title: id, status_id: "s", parent_id: null, created_at: "", tags: [], assignees: [], ...extra }) as Task;

describe("ordering", () => {
  const column = [task("a", 100), task("b", 200), task("c", 300)];
  const orderAfter = (moving: string, before: string | null) => {
    const position = dropPosition(column, moving, before);
    const moved = column.map((t) => (t.id === moving ? { ...t, position } : t));
    return tasksInStatus(moved, "s").map((t) => t.id).join("");
  };

  it("drops before the target card, or last", () => {
    expect(orderAfter("c", "a")).toBe("cab");
    expect(orderAfter("c", "b")).toBe("acb");
    expect(orderAfter("a", "c")).toBe("bac");
    expect(orderAfter("a", null)).toBe("bca");
  });
  it("handles an empty column", () => expect(dropPosition([], "x", null)).toBeGreaterThan(0));
  it("leaves subtasks out of columns", () =>
    expect(tasksInStatus([task("a", 1), task("sub", 2, { parent_id: "a" })], "s")).toHaveLength(1));
});

describe("filterTasks", () => {
  const all = [
    task("Weld frame", 1, { tags: [{ name: "drivetrain" }] as Task["tags"] }),
    task("Order belts", 2, { assignees: [{ id: "u1" }] as Task["assignees"] }),
  ];
  it("matches titles, tags and assignees", () => {
    expect(filterTasks(all, { query: "WELD", assigneeId: null })).toHaveLength(1);
    expect(filterTasks(all, { query: "drive", assigneeId: null })[0].id).toBe("Weld frame");
    expect(filterTasks(all, { query: "", assigneeId: "u1" })[0].id).toBe("Order belts");
    expect(filterTasks(all, { query: "weld", assigneeId: "u1" })).toHaveLength(0);
  });
});

describe("dueBucket", () => {
  it.each([
    [null, "none"],
    ["2026-12-30", "overdue"],
    ["2026-12-31", "today"],
    ["2027-01-07", "week"],
    ["2027-01-08", "later"],
  ])("%s → %s", (due, bucket) => expect(dueBucket(due, "2026-12-31")).toBe(bucket));
});

describe("mentions", () => {
  const dana = "11111111-1111-1111-1111-111111111111";
  const danaD = "22222222-2222-2222-2222-222222222222";
  it("round-trips, preferring the longest name", () => {
    const body = serializeMentions("@Dana D hi @Dana", { Dana: dana, "Dana D": danaD });
    expect(mentionedUserIds(body)).toEqual([danaD, dana]);
    expect(commentPreview(body)).toBe("@Dana D hi @Dana");
  });
  it("finds the query at the caret only at a word start", () => {
    expect(activeMentionQuery("hey @da", 7)).toEqual({ query: "da", start: 4 });
    expect(activeMentionQuery("a@b.com", 7)).toBeNull();
  });
});
