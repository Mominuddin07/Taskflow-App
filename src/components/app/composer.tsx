"use client";

import { forwardRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, CornerDownLeft, Plus } from "lucide-react";
import type { TaskPriority } from "@/lib/database.types";
import { PRIORITIES } from "./priority";

type NewTask = { title: string; priority: TaskPriority; due_date: string | null };

export const Composer = forwardRef<HTMLInputElement, { onAdd: (t: NewTask) => void; defaultDue?: string | null }>(
  function Composer({ onAdd, defaultDue = null }, ref) {
    const [title, setTitle] = useState("");
    const [priority, setPriority] = useState<TaskPriority>("medium");
    const [due, setDue] = useState("");
    const [focused, setFocused] = useState(false);
    const open = focused || title.length > 0;

    function submit(e: React.FormEvent) {
      e.preventDefault();
      const trimmed = title.trim();
      if (!trimmed) return;
      onAdd({ title: trimmed, priority, due_date: due || defaultDue });
      setTitle("");
      setDue("");
      setPriority("medium");
    }

    return (
      <motion.form
        onSubmit={submit}
        onFocus={() => setFocused(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
        animate={{
          borderColor: open ? "rgba(155,140,255,0.45)" : "rgba(255,255,255,0.08)",
          boxShadow: open ? "0 0 0 4px rgba(124,108,255,0.12), 0 20px 40px -20px rgba(124,108,255,0.45)" : "0 0 0 0 rgba(0,0,0,0)",
        }}
        className="overflow-hidden rounded-2xl border bg-white/[0.03] backdrop-blur-xl"
      >
        <div className="flex items-center gap-3 px-4">
          <motion.span animate={{ rotate: open ? 90 : 0 }} className="text-brand-300">
            <Plus className="size-5" />
          </motion.span>
          <input
            ref={ref}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && (e.currentTarget.blur(), setTitle(""))}
            placeholder="Add a task…"
            aria-label="New task title"
            maxLength={200}
            className="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-zinc-500"
          />
          {!open && <span className="kbd hidden sm:inline-flex">N</span>}
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 36 }}
            >
              <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] px-3 py-2.5">
                <div className="flex rounded-lg border border-white/[0.08] bg-white/[0.02] p-0.5" role="radiogroup" aria-label="Priority">
                  {PRIORITIES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={priority === p.id}
                      onClick={() => setPriority(p.id)}
                      className={`relative flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition ${
                        priority === p.id ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      {priority === p.id && (
                        <motion.span layoutId="prio-pill" className="absolute inset-0 rounded-md bg-white/[0.09]" />
                      )}
                      <span className={`relative size-1.5 rounded-full ${p.dot}`} />
                      <span className="relative">{p.label}</span>
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] px-2.5 py-1 text-xs text-zinc-400 focus-within:border-brand-400/50">
                  <CalendarDays className="size-3.5" />
                  <input
                    type="date"
                    value={due}
                    onChange={(e) => setDue(e.target.value)}
                    aria-label="Due date"
                    className="bg-transparent text-zinc-200 outline-none [color-scheme:dark]"
                  />
                </label>
                <button type="submit" disabled={!title.trim()} className="btn-primary ml-auto h-8 px-3 text-xs">
                  Add task <CornerDownLeft className="size-3.5 opacity-70" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.form>
    );
  },
);
