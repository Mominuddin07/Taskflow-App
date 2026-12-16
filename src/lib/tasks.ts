import type { Task, TaskPriority } from "./database.types";

export type View = "all" | "today" | "upcoming" | "overdue" | "completed";
export type Sort = "smart" | "newest" | "due" | "priority";

const PRIORITY_RANK: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };

/** Today's date as YYYY-MM-DD in the viewer's own timezone. */
export function localToday(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function dueStatus(task: Pick<Task, "due_date" | "is_complete">, today: string | null) {
  if (!task.due_date || !today || task.is_complete) return "none" as const;
  if (task.due_date < today) return "overdue" as const;
  if (task.due_date === today) return "today" as const;
  return "upcoming" as const;
}

export function formatDue(date: string, today: string | null) {
  if (today) {
    const diff = daysBetween(today, date);
    if (diff === 0) return "Today";
    if (diff === 1) return "Tomorrow";
    if (diff === -1) return "Yesterday";
    if (diff > 1 && diff < 7) return weekday(date);
  }
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function weekday(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "long" });
}

function utcDay(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d); // JS months are 0-based
}

export function daysBetween(from: string, to: string) {
  return Math.round((utcDay(to) - utcDay(from)) / 86_400_000);
}

export function inView(task: Task, view: View, today: string | null) {
  const status = dueStatus(task, today);
  switch (view) {
    case "all":
      return true;
    case "completed":
      return task.is_complete;
    case "today":
      return !task.is_complete && (status === "today" || status === "overdue");
    case "upcoming":
      return !task.is_complete && status === "upcoming";
    case "overdue":
      return status === "overdue";
  }
}

export function countViews(tasks: Task[], today: string | null): Record<View, number> {
  const views: View[] = ["all", "today", "upcoming", "overdue", "completed"];
  return Object.fromEntries(views.map((v) => [v, tasks.filter((t) => inView(t, v, today)).length])) as Record<View, number>;
}

export function visibleTasks(tasks: Task[], view: View, sort: Sort, query: string, today: string | null) {
  const q = query.trim().toLowerCase();
  const list = tasks.filter((t) => inView(t, view, today) && (!q || t.title.toLowerCase().includes(q)));
  const byNewest = (a: Task, b: Task) => b.created_at.localeCompare(a.created_at);
  const byDue = (a: Task, b: Task) => {
    if (a.due_date === b.due_date) return 0;
    if (!a.due_date) return 1;
    if (!b.due_date) return -1;
    return a.due_date.localeCompare(b.due_date);
  };
  const byPriority = (a: Task, b: Task) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];

  return list.sort((a, b) => {
    // Open tasks always sit above finished ones.
    if (a.is_complete !== b.is_complete) return a.is_complete ? 1 : -1;
    switch (sort) {
      case "priority":
        return byPriority(a, b) || byNewest(a, b);
      case "due":
        return byDue(a, b) || byNewest(a, b);
      case "newest":
        return byNewest(a, b);
      case "smart":
        // Most urgent first: by due date, then priority, then newest.
        return byDue(a, b) || byPriority(a, b) || byNewest(a, b);
    }
  });
}
