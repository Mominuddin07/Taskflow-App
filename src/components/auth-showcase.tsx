"use client";

import { motion } from "motion/react";
import { CalendarDays, Flag, ShieldCheck, Zap } from "lucide-react";
import { CheckCircle } from "@/components/ui/check-circle";

const CARDS = [
  { title: "Ship portfolio redesign", tag: "High", tone: "text-red-300 bg-red-500/15", due: "Today", done: true, x: "-8%", y: "6%", r: -6, d: 0 },
  { title: "Review pull request", tag: "Medium", tone: "text-amber-300 bg-amber-500/15", due: "Tomorrow", done: false, x: "18%", y: "34%", r: 4, d: 1.2 },
  { title: "Write RLS tests", tag: "High", tone: "text-red-300 bg-red-500/15", due: "Fri", done: true, x: "-4%", y: "62%", r: -3, d: 2.4 },
];

/** Decorative right-hand panel on auth pages: floating task cards over a glowing gradient. */
export function AuthShowcase() {
  return (
    <aside className="relative hidden overflow-hidden border-l border-white/[0.06] bg-ink-900 lg:block">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(124,108,255,0.35),transparent_55%),radial-gradient(ellipse_at_80%_80%,rgba(79,140,255,0.25),transparent_50%)]" />
      <div aria-hidden className="bg-grid absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      <div className="relative flex h-full flex-col justify-between p-12">
        <div className="relative mx-auto mt-10 h-[340px] w-full max-w-md">
          {CARDS.map((c) => (
            <motion.div
              key={c.title}
              className="glass absolute left-1/2 w-72 -translate-x-1/2 p-4"
              style={{ top: c.y, marginLeft: c.x, rotate: c.r }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: [0, -10, 0] }}
              transition={{
                opacity: { duration: 0.8, delay: c.d * 0.2 },
                y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: c.d },
              }}
            >
              <div className="flex items-center gap-3">
                <CheckCircle checked={c.done} />
                <p className={`text-sm ${c.done ? "text-zinc-500 line-through" : "text-white"}`}>{c.title}</p>
              </div>
              <div className="mt-2.5 flex gap-2 pl-8 text-[11px]">
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-px ${c.tone}`}>
                  <Flag className="size-2.5" /> {c.tag}
                </span>
                <span className="inline-flex items-center gap-1 text-zinc-500">
                  <CalendarDays className="size-3" /> {c.due}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="space-y-6">
          <blockquote className="max-w-md text-2xl leading-snug font-medium tracking-tight text-balance text-white">
            &ldquo;A to-do list should feel instant and stay private. So I built one that does both.&rdquo;
          </blockquote>
          <div className="flex gap-6 text-sm text-zinc-400">
            <span className="inline-flex items-center gap-2"><Zap className="size-4 text-brand-300" /> Optimistic UI</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-brand-300" /> Row-level security</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
