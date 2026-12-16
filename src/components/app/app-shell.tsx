"use client";

import { useEffect, useMemo, useOptimistic, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { ArrowDownUp, Keyboard, Search } from "lucide-react";
import type { Task, TaskPriority } from "@/lib/database.types";
import { countViews, dueStatus, localToday, visibleTasks, type Sort, type View } from "@/lib/tasks";
import { clearCompleted, createTask, deleteTask, updateTask, type ActionResult } from "@/app/tasks/actions";
import { signOut } from "@/app/(auth)/actions";
import { Sidebar, MobileViews, VIEWS } from "./sidebar";
import { Composer } from "./composer";
import { TaskRow } from "./task-row";
import { Stats } from "./stats";
import { EmptyState } from "./empty-state";
import { UserMenu } from "./user-menu";
import { ShortcutsDialog } from "./shortcuts-dialog";
import { useRealtimeTasks } from "./use-realtime";
import { Logo } from "@/components/logo";

type Op =
  | { type: "add"; task: Task }
  | { type: "update"; id: string; patch: Partial<Task> }
  | { type: "delete"; id: string }
  | { type: "clear" };

function reducer(tasks: Task[], op: Op): Task[] {
  switch (op.type) {
    case "add":
      return [op.task, ...tasks];
    case "update":
      return tasks.map((t) => (t.id === op.id ? { ...t, ...op.patch } : t));
    case "delete":
      return tasks.filter((t) => t.id !== op.id);
    case "clear":
      return tasks.filter((t) => !t.is_complete);
  }
}

const noopSubscribe = () => () => {};
const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

async function celebrate() {
  const confetti = (await import("canvas-confetti")).default;
  const colors = ["#9b8cff", "#4f8cff", "#b9b0ff", "#ffffff", "#34d399"];
  confetti({ particleCount: 90, spread: 75, origin: { y: 0.7 }, colors, disableForReducedMotion: true });
  setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0, y: 0.8 }, colors, disableForReducedMotion: true }), 150);
  setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1, y: 0.8 }, colors, disableForReducedMotion: true }), 300);
}

export function AppShell({ tasks, email, userId }: { tasks: Task[]; email: string; userId: string }) {
  const [optimistic, apply] = useOptimistic(tasks, reducer);
  const [, startTransition] = useTransition();
  const [view, setView] = useState<View>("all");
  const [sort, setSort] = useState<Sort>("smart");
  const [query, setQuery] = useState("");
  const [help, setHelp] = useState(false);
  const composerRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  // null during SSR so server and client HTML match; real values once hydrated.
  const today = useSyncExternalStore(noopSubscribe, localToday, () => null);
  const hello = useSyncExternalStore(noopSubscribe, greeting, () => "Welcome back");
  const dateLabel = useSyncExternalStore(
    noopSubscribe,
    () => new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }),
    () => "",
  );
  const live = useRealtimeTasks(userId);

  /** Show the change instantly, then sync to the server. If it fails, React rolls the UI back. */
  function mutate(op: Op, call: () => Promise<ActionResult>, onOk?: () => void) {
    startTransition(async () => {
      apply(op);
      const res = await call();
      if (res.error) toast.error(res.error);
      else onOk?.();
    });
  }

  const handlers = {
    add(input: { title: string; priority: TaskPriority; due_date: string | null; is_complete?: boolean; notes?: string | null }) {
      const now = new Date().toISOString();
      const temp: Task = {
        id: `temp-${crypto.randomUUID()}`,
        user_id: userId,
        notes: null,
        is_complete: false,
        completed_at: null,
        created_at: now,
        updated_at: now,
        ...input,
      };
      mutate({ type: "add", task: temp }, () => createTask(input));
    },
    toggle(task: Task) {
      const nowDone = !task.is_complete;
      const remainingOpen = optimistic.filter((t) => !t.is_complete && t.id !== task.id).length;
      mutate({ type: "update", id: task.id, patch: { is_complete: nowDone } }, () => updateTask(task.id, { is_complete: nowDone }));
      if (nowDone && remainingOpen === 0 && optimistic.length > 1) {
        celebrate();
        toast.success("Everything's done. Take a break!");
      }
    },
    save(task: Task, patch: Partial<Pick<Task, "title" | "priority" | "due_date">>) {
      mutate({ type: "update", id: task.id, patch }, () => updateTask(task.id, patch), () => toast.success("Task updated"));
    },
    remove(task: Task) {
      mutate({ type: "delete", id: task.id }, () => deleteTask(task.id), () =>
        toast("Task deleted", {
          description: task.title,
          action: {
            label: "Undo",
            onClick: () =>
              handlers.add({
                title: task.title,
                priority: task.priority,
                due_date: task.due_date,
                is_complete: task.is_complete,
                notes: task.notes,
              }),
          },
        }),
      );
    },
    clear() {
      const n = optimistic.filter((t) => t.is_complete).length;
      mutate({ type: "clear" }, clearCompleted, () => toast.success(`Cleared ${n} completed ${n === 1 ? "task" : "tasks"}`));
    },
  };

  // Keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
      if (e.key === "Escape") return setHelp(false);
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "n") {
        e.preventDefault();
        composerRef.current?.focus();
      } else if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      else if (e.key === "?") setHelp((h) => !h);
      else if (/^[1-5]$/.test(e.key)) setView(VIEWS[Number(e.key) - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counts = useMemo(() => countViews(optimistic, today), [optimistic, today]);
  const shown = useMemo(() => visibleTasks(optimistic, view, sort, query, today), [optimistic, view, sort, query, today]);
  const dueToday = useMemo(() => optimistic.filter((t) => dueStatus(t, today) === "today").length, [optimistic, today]);
  const pct = counts.all ? Math.round((counts.completed / counts.all) * 100) : 0;
  const viewMeta = VIEWS.find((v) => v.id === view)!;

  return (
    <div className="flex min-h-dvh">
      <Sidebar view={view} counts={counts} onChange={setView} footer={<UserMenu email={email} onShortcuts={() => setHelp(true)} />} />

      <div className="relative isolate min-w-0 flex-1">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(124,108,255,0.16),transparent)]" />

        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-ink-950/70 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-4xl items-center gap-3 px-4 sm:px-8">
            <div className="lg:hidden"><Logo href="/tasks" /></div>
            <label className="relative ml-auto w-full max-w-xs lg:ml-0">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && (setQuery(""), e.currentTarget.blur())}
                placeholder="Search tasks…"
                aria-label="Search tasks"
                className="input h-9 pr-8 pl-9"
              />
              <span className="kbd absolute top-1/2 right-2 hidden -translate-y-1/2 sm:inline-flex">/</span>
            </label>
            <div className="ml-auto flex items-center gap-2">
              <span
                title={live === "live" ? "Changes sync across your devices" : "Reconnecting…"}
                className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-400 sm:inline-flex"
              >
                <span className="relative flex size-2">
                  {live === "live" && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-60" />}
                  <span className={`relative size-2 rounded-full ${live === "live" ? "bg-emerald-400" : "bg-amber-400"}`} />
                </span>
                {live === "live" ? "Live" : "Connecting"}
              </span>
              <button onClick={() => setHelp(true)} className="icon-btn hidden sm:inline-flex" aria-label="Keyboard shortcuts">
                <Keyboard className="size-4" />
              </button>
              <div className="lg:hidden">
                <form action={signOut}>
                  <button className="btn-ghost h-9 px-2.5 text-xs">Sign out</button>
                </form>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-8 sm:py-10">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-1">
            <p className="text-sm text-zinc-500">
              {hello}, <span className="text-zinc-300">{email.split("@")[0]}</span>
              {dateLabel && <> · {dateLabel}</>}
            </p>
            <h1 className="flex items-center gap-3 text-3xl font-semibold tracking-[-0.03em] text-white">
              <viewMeta.Icon className={`size-7 ${viewMeta.tone ?? "text-brand-300"}`} />
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={view}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                >
                  {viewMeta.label}
                </motion.span>
              </AnimatePresence>
            </h1>
          </motion.div>

          <Stats pct={pct} today={dueToday} overdue={counts.overdue} completed={counts.completed} />

          <MobileViews view={view} counts={counts} onChange={setView} />

          <Composer ref={composerRef} onAdd={handlers.add} defaultDue={view === "today" ? today : null} />

          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>
              {shown.length} {shown.length === 1 ? "task" : "tasks"}
              {query && <> matching “{query}”</>}
            </span>
            <label className="inline-flex items-center gap-1.5">
              <ArrowDownUp className="size-3.5" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                aria-label="Sort tasks"
                className="cursor-pointer bg-transparent text-zinc-300 outline-none"
              >
                <option className="bg-ink-900" value="smart">Smart order</option>
                <option className="bg-ink-900" value="due">Due date</option>
                <option className="bg-ink-900" value="priority">Priority</option>
                <option className="bg-ink-900" value="newest">Newest</option>
              </select>
            </label>
          </div>

          {shown.length > 0 ? (
            <motion.ul layout className="space-y-2">
              <AnimatePresence initial={false} mode="popLayout">
                {shown.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    today={today}
                    onToggle={() => handlers.toggle(task)}
                    onSave={(patch) => handlers.save(task, patch)}
                    onDelete={() => handlers.remove(task)}
                  />
                ))}
              </AnimatePresence>
            </motion.ul>
          ) : (
            <EmptyState view={view} searching={Boolean(query)} />
          )}

          {counts.completed > 0 && (view === "all" || view === "completed") && (
            <div className="flex justify-end">
              <button onClick={handlers.clear} className="btn-ghost text-xs">
                Clear {counts.completed} completed
              </button>
            </div>
          )}
        </main>
      </div>

      <ShortcutsDialog open={help} onClose={() => setHelp(false)} />
    </div>
  );
}
