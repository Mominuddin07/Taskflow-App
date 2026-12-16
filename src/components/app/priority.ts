import type { TaskPriority } from "@/lib/database.types";

export const PRIORITIES: { id: TaskPriority; label: string; dot: string; pill: string }[] = [
  { id: "high", label: "High", dot: "bg-red-400", pill: "bg-red-500/12 text-red-300 ring-red-500/25" },
  { id: "medium", label: "Medium", dot: "bg-amber-400", pill: "bg-amber-500/12 text-amber-300 ring-amber-500/25" },
  { id: "low", label: "Low", dot: "bg-zinc-400", pill: "bg-white/[0.05] text-zinc-300 ring-white/10" },
];
export const PRIORITY = Object.fromEntries(PRIORITIES.map((p) => [p.id, p])) as Record<TaskPriority, (typeof PRIORITIES)[number]>;
