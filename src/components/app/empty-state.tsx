"use client";

import { motion } from "motion/react";
import { CalendarClock, CheckCheck, PartyPopper, Search, ShieldCheck, Sun } from "lucide-react";
import type { View } from "@/lib/tasks";

const COPY: Record<View | "search", [typeof Sun, string, string]> = {
  all: [ShieldCheck, "A fresh start", "Add your first task above. It's saved to your account and only you can see it."],
  today: [Sun, "Nothing due today", "Enjoy the breathing room, or plan something for later."],
  upcoming: [CalendarClock, "No upcoming tasks", "Give a task a future due date and it will show up here."],
  overdue: [PartyPopper, "Nothing overdue", "You're on top of everything. Nice work."],
  completed: [CheckCheck, "Nothing completed yet", "Tick off a task and it will land here."],
  search: [Search, "No matches", "Try a different search."],
};

export function EmptyState({ view, searching }: { view: View; searching: boolean }) {
  const [Icon, title, body] = COPY[searching ? "search" : view];
  return (
    <motion.div
      key={searching ? "search" : view}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center"
    >
      <div className="relative mb-5">
        <motion.div
          className="absolute inset-0 rounded-2xl bg-brand-500/30 blur-xl"
          animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
        <div className="animate-float relative flex size-14 items-center justify-center rounded-2xl border border-white/10 bg-ink-850">
          <Icon className="size-6 text-brand-300" />
        </div>
      </div>
      <h2 className="font-medium text-white">{title}</h2>
      <p className="mt-1.5 max-w-xs text-sm text-zinc-400">{body}</p>
    </motion.div>
  );
}
