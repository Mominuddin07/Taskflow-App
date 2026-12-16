"use client";

import { motion } from "motion/react";
import { AlertTriangle, CalendarClock, CheckCheck, Inbox, Sun, type LucideIcon } from "lucide-react";
import type { View } from "@/lib/tasks";
import { Logo } from "@/components/logo";

export const VIEWS: { id: View; label: string; Icon: LucideIcon; tone?: string }[] = [
  { id: "all", label: "All tasks", Icon: Inbox },
  { id: "today", label: "Today", Icon: Sun, tone: "text-amber-300" },
  { id: "upcoming", label: "Upcoming", Icon: CalendarClock, tone: "text-sky-300" },
  { id: "overdue", label: "Overdue", Icon: AlertTriangle, tone: "text-red-300" },
  { id: "completed", label: "Completed", Icon: CheckCheck, tone: "text-emerald-300" },
];

export function Sidebar({
  view,
  counts,
  onChange,
  footer,
}: {
  view: View;
  counts: Record<View, number>;
  onChange: (v: View) => void;
  footer: React.ReactNode;
}) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-white/[0.06] bg-ink-900/60 p-4 backdrop-blur-xl lg:flex">
      <div className="px-2 pt-1 pb-6">
        <Logo href="/tasks" />
      </div>
      <p className="px-3 pb-2 text-[11px] font-medium tracking-wider text-zinc-600 uppercase">Views</p>
      <nav className="space-y-0.5">
        {VIEWS.map(({ id, label, Icon, tone }) => {
          const active = id === view;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                active ? "text-white" : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-lg border border-white/[0.08] bg-white/[0.07]"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <Icon className={`relative size-4 ${active ? tone ?? "text-brand-300" : ""}`} />
              <span className="relative flex-1 text-left">{label}</span>
              <span
                className={`relative min-w-6 rounded-md px-1.5 text-center text-xs tabular-nums ${
                  id === "overdue" && counts.overdue > 0 ? "bg-red-500/15 text-red-300" : "text-zinc-500"
                }`}
              >
                {counts[id]}
              </span>
            </button>
          );
        })}
      </nav>
      <div className="mt-auto">{footer}</div>
    </aside>
  );
}

export function MobileViews({ view, counts, onChange }: { view: View; counts: Record<View, number>; onChange: (v: View) => void }) {
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden [&::-webkit-scrollbar]:hidden">
      {VIEWS.map(({ id, label, Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`relative flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${
            id === view ? "border-brand-400/40 bg-brand-500/15 text-white" : "border-white/10 text-zinc-400"
          }`}
        >
          <Icon className="size-3.5" /> {label}
          <span className="tabular-nums opacity-60">{counts[id]}</span>
        </button>
      ))}
    </div>
  );
}
