import { describe, expect, it } from "vitest";
import type { Task } from "@/lib/database.types";
import { countViews, daysBetween, dueStatus, formatDue, inView, localToday, visibleTasks } from "@/lib/tasks";

const TODAY = "2026-12-15";
let n = 0;
function task(over: Partial<Task> = {}): Task {
  n += 1;
  return {
    id: `id-${n}`,
    user_id: "u",
    title: `Task ${n}`,
    notes: null,
    priority: "medium",
    due_date: null,
    is_complete: false,
    completed_at: null,
    created_at: `2026-12-0${(n % 9) + 1}T10:00:00Z`,
    updated_at: "2026-12-01T10:00:00Z",
    ...over,
  };
}

describe("localToday", () => {
  it("formats a date as YYYY-MM-DD with zero padding", () => {
    expect(localToday(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("dueStatus", () => {
  it("classifies overdue, today, upcoming and none", () => {
    expect(dueStatus(task({ due_date: "2026-12-14" }), TODAY)).toBe("overdue");
    expect(dueStatus(task({ due_date: TODAY }), TODAY)).toBe("today");
    expect(dueStatus(task({ due_date: "2026-12-20" }), TODAY)).toBe("upcoming");
    expect(dueStatus(task(), TODAY)).toBe("none");
  });
  it("never marks completed tasks as overdue", () => {
    expect(dueStatus(task({ due_date: "2020-01-01", is_complete: true }), TODAY)).toBe("none");
  });
  it("returns none before the client knows today's date (SSR)", () => {
    expect(dueStatus(task({ due_date: "2020-01-01" }), null)).toBe("none");
  });
});

describe("daysBetween / formatDue", () => {
  it("counts whole days across month boundaries", () => {
    expect(daysBetween("2026-11-30", "2026-12-02")).toBe(2);
    expect(daysBetween("2026-12-15", "2026-12-14")).toBe(-1);
  });
  it("uses friendly relative labels", () => {
    expect(formatDue(TODAY, TODAY)).toBe("Today");
    expect(formatDue("2026-12-16", TODAY)).toBe("Tomorrow");
    expect(formatDue("2026-12-14", TODAY)).toBe("Yesterday");
  });
});

describe("views", () => {
  const overdue = task({ due_date: "2026-12-10" });
  const dueToday = task({ due_date: TODAY });
  const upcoming = task({ due_date: "2026-12-30" });
  const done = task({ is_complete: true, due_date: "2026-12-01" });
  const undated = task();
  const all = [overdue, dueToday, upcoming, done, undated];

  it("puts overdue tasks in Today as well as Overdue", () => {
    expect(inView(overdue, "today", TODAY)).toBe(true);
    expect(inView(overdue, "overdue", TODAY)).toBe(true);
  });
  it("counts every view", () => {
    expect(countViews(all, TODAY)).toEqual({ all: 5, today: 2, upcoming: 1, overdue: 1, completed: 1 });
  });
});

describe("visibleTasks", () => {
  it("always sorts open tasks above completed ones", () => {
    const done = task({ is_complete: true, priority: "high" });
    const open = task({ priority: "low" });
    expect(visibleTasks([done, open], "all", "priority", "", TODAY).map((t) => t.id)).toEqual([open.id, done.id]);
  });
  it("sorts by priority, then newest", () => {
    const low = task({ priority: "low" });
    const high = task({ priority: "high" });
    const med = task({ priority: "medium" });
    expect(visibleTasks([low, high, med], "all", "priority", "", TODAY).map((t) => t.priority)).toEqual([
      "high",
      "medium",
      "low",
    ]);
  });
  it("smart order puts the soonest due date first and undated tasks last", () => {
    const later = task({ due_date: "2026-12-20" });
    const soon = task({ due_date: "2026-12-16" });
    const none = task();
    expect(visibleTasks([none, later, soon], "all", "smart", "", TODAY).map((t) => t.id)).toEqual([soon.id, later.id, none.id]);
  });
  it("searches titles case-insensitively", () => {
    const a = task({ title: "Write RLS tests" });
    const b = task({ title: "Buy milk" });
    expect(visibleTasks([a, b], "all", "newest", "  rls ", TODAY)).toEqual([a]);
  });
});
