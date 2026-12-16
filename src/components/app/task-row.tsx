"use client";

import { forwardRef, useState } from "react";
import { motion } from "motion/react";
import { CalendarDays, Check, Pencil, Trash2, X } from "lucide-react";
import type { Task, TaskPriority } from "@/lib/database.types";
import { dueStatus, formatDue } from "@/lib/tasks";
import { CheckCircle } from "@/components/ui/check-circle";
import { PRIORITIES, PRIORITY } from "./priority";

type Patch = Partial<Pick<Task, "title" | "priority" | "due_date">>;

const DUE_TONE = {
  overdue: "text-red-300",
  today: "text-amber-300",
  upcoming: "text-zinc-400",
  none: "text-zinc-500",
};

export const TaskRow = forwardRef<
  HTMLLIElement,
  {
    task: Task;
    today: string | null;
    onToggle: () => void;
    onSave: (patch: Patch) => void;
    onDelete: () => void;
  }
>(function TaskRow({ task, today, onToggle, onSave, onDelete }, ref) {
  const [editing, setEditing] = useState(false);
  const pending = task.id.startsWith("temp-");
  const status = dueStatus(task, today);
  const prio = PRIORITY[task.priority];

  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: pending ? 0.6 : 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      className={`group relative rounded-xl border bg-white/[0.025] transition-colors ${
        editing ? "border-brand-400/40 bg-white/[0.04]" : "border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.04]"
      }`}
    >
      {/* priority accent */}
      <span className={`absolute top-3 bottom-3 left-0 w-[3px] rounded-r-full ${prio.dot} ${task.is_complete ? "opacity-20" : "opacity-70"}`} />

      {editing ? (
        <EditForm task={task} onCancel={() => setEditing(false)} onSave={(p) => (onSave(p), setEditing(false))} />
      ) : (
        <div className="flex items-center gap-3.5 py-3 pr-2 pl-4">
          <button
            onClick={onToggle}
            disabled={pending}
            role="checkbox"
            aria-checked={task.is_complete}
            aria-label={`Mark “${task.title}” as ${task.is_complete ? "not done" : "done"}`}
            className="rounded-full p-0.5"
          >
            <CheckCircle checked={task.is_complete} />
          </button>

          <div className="min-w-0 flex-1" onDoubleClick={() => !pending && setEditing(true)}>
            <p className="relative inline-block max-w-full break-words">
              <span className={`transition-colors duration-300 ${task.is_complete ? "text-zinc-500" : "text-zinc-100"}`}>
                {task.title}
              </span>
              <motion.span
                aria-hidden
                className="absolute top-1/2 left-0 h-px bg-zinc-500"
                initial={false}
                animate={{ width: task.is_complete ? "100%" : "0%" }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              />
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 ring-1 ${prio.pill}`}>
                <span className={`size-1.5 rounded-full ${prio.dot}`} /> {prio.label}
              </span>
              {task.due_date && (
                <span className={`inline-flex items-center gap-1 ${task.is_complete ? "text-zinc-600" : DUE_TONE[status]}`}>
                  <CalendarDays className="size-3.5" />
                  {status === "overdue" && "Overdue · "}
                  {formatDue(task.due_date, today)}
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-0.5 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
            <button onClick={() => setEditing(true)} disabled={pending} className="icon-btn" aria-label={`Edit “${task.title}”`}>
              <Pencil className="size-4" />
            </button>
            <button onClick={onDelete} disabled={pending} className="icon-btn hover:!bg-red-500/10 hover:!text-red-300" aria-label={`Delete “${task.title}”`}>
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      )}
    </motion.li>
  );
});

function EditForm({ task, onSave, onCancel }: { task: Task; onSave: (p: Patch) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(task.title);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [due, setDue] = useState(task.due_date ?? "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (title.trim()) onSave({ title: title.trim(), priority, due_date: due || null });
      }}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
      className="space-y-3 p-3 pl-4"
    >
      <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} aria-label="Task title" className="input" />
      <div className="flex flex-wrap items-center gap-2">
        <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} aria-label="Priority" className="input h-8 w-auto py-0 text-xs">
          {PRIORITIES.map((p) => (
            <option key={p.id} value={p.id} className="bg-ink-900">{p.label} priority</option>
          ))}
        </select>
        <input type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date" className="input h-8 w-auto py-0 text-xs [color-scheme:dark]" />
        <div className="ml-auto flex gap-1.5">
          <button type="button" onClick={onCancel} className="btn-ghost h-8 px-2.5 text-xs"><X className="size-3.5" /> Cancel</button>
          <button type="submit" disabled={!title.trim()} className="btn-primary h-8 px-3 text-xs"><Check className="size-3.5" /> Save</button>
        </div>
      </div>
    </form>
  );
}
