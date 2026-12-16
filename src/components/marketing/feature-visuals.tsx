"use client";

import { motion } from "motion/react";
import { Check, Laptop, Lock, RotateCcw, ShieldCheck, Smartphone, Trash2, X, Zap } from "lucide-react";

const loop = { repeat: Infinity, repeatType: "loop" as const };

export function RealtimeVisual() {
  return (
    <div className="relative flex h-40 items-center justify-between px-6">
      {[Laptop, Smartphone].map((Icon, i) => (
        <div key={i} className="relative z-10 w-28 rounded-xl border border-white/10 bg-ink-900 p-2.5">
          <Icon className="mb-2 size-4 text-zinc-500" />
          <div className="space-y-1.5">
            <div className="h-1.5 w-16 rounded-full bg-white/10" />
            <motion.div
              className="flex items-center gap-1.5 rounded-md bg-brand-500/20 px-1.5 py-1"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: [0, 1, 1, 0], x: [-6, 0, 0, 0] }}
              transition={{ duration: 3, times: [0, 0.15 + i * 0.25, 0.85, 1], ...loop }}
            >
              <span className="size-2 rounded-full bg-brand-400" />
              <span className="h-1.5 w-12 rounded-full bg-brand-300/60" />
            </motion.div>
            <div className="h-1.5 w-12 rounded-full bg-white/10" />
          </div>
        </div>
      ))}
      <svg className="absolute inset-x-24 top-1/2 h-8 -translate-y-1/2" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden>
        <line x1="0" y1="10" x2="100" y2="10" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
      </svg>
      <motion.span
        className="absolute top-1/2 left-[7.5rem] size-2.5 -translate-y-1/2 rounded-full bg-sky-300 shadow-[0_0_14px_3px_rgba(79,140,255,0.8)]"
        animate={{ left: ["7.5rem", "calc(100% - 8.5rem)"], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 3, times: [0, 0.15, 0.4, 0.45], ease: "easeInOut", ...loop }}
      />
    </div>
  );
}

export function LockVisual() {
  return (
    <div className="relative flex h-40 items-center justify-center gap-3 px-3">
      <div className="space-y-2">
        {["alice", "alice", "alice"].map((u, i) => (
          <div key={i} className="flex items-center gap-1.5 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[11px] whitespace-nowrap text-emerald-300">
            <Check className="size-3" /> {u}
          </div>
        ))}
      </div>
      <motion.div
        className="relative flex size-14 shrink-0 items-center justify-center rounded-2xl border border-brand-400/30 bg-brand-500/15"
        animate={{ boxShadow: ["0 0 0 0 rgba(124,108,255,0)", "0 0 40px 4px rgba(124,108,255,0.35)", "0 0 0 0 rgba(124,108,255,0)"] }}
        transition={{ duration: 2.4, ...loop }}
      >
        <ShieldCheck className="size-7 text-brand-300" />
      </motion.div>
      <div className="relative w-[4.5rem] shrink-0">
        <motion.div
          className="flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/10 px-2 py-1 text-[11px] whitespace-nowrap text-red-300"
          animate={{ x: [30, 0, 0, 30], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 2.4, times: [0, 0.3, 0.75, 1], ...loop }}
        >
          <Lock className="size-3" /> bob
        </motion.div>
        <motion.p
          className="mt-2 flex items-center gap-1 font-mono text-[10px] text-red-400/80"
          animate={{ opacity: [0, 0, 1, 0] }}
          transition={{ duration: 2.4, times: [0, 0.3, 0.45, 1], ...loop }}
        >
          <X className="size-3" /> 0 rows
        </motion.p>
      </div>
    </div>
  );
}

export function InstantVisual() {
  return (
    <div className="flex h-40 flex-col justify-center gap-4 px-6">
      {[
        ["UI updates", 0.25, "from-brand-400 to-sky-glow", "~0 ms"],
        ["Server confirms", 1.6, "from-white/30 to-white/10", "in background"],
      ].map(([label, dur, grad, note]) => (
        <div key={label as string}>
          <div className="mb-1.5 flex justify-between text-[11px] text-zinc-400">
            <span className="flex items-center gap-1">
              {label === "UI updates" && <Zap className="size-3 text-brand-300" />} {label}
            </span>
            <span className="font-mono">{note}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div
              className={`h-full rounded-full bg-gradient-to-r ${grad}`}
              animate={{ width: ["0%", "100%", "100%"] }}
              transition={{ duration: 2.6, times: [0, (dur as number) / 2.6, 1], ...loop }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ShortcutsVisual() {
  const keys = [["N", "New task"], ["/", "Search"], ["Esc", "Cancel"], ["?", "Help"]];
  return (
    <div className="grid h-40 grid-cols-2 place-content-center gap-3 px-6">
      {keys.map(([k, label], i) => (
        <motion.div
          key={k}
          className="flex items-center gap-2 text-xs text-zinc-400"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.4, delay: i * 0.6, ...loop }}
        >
          <motion.span
            className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] px-2 font-mono text-sm text-white shadow-[0_2px_0_0_rgba(255,255,255,0.1)]"
            animate={{ y: [0, 2, 0], boxShadow: ["0 2px 0 0 rgba(255,255,255,0.1)", "0 0 0 0 rgba(255,255,255,0.1)", "0 2px 0 0 rgba(255,255,255,0.1)"] }}
            transition={{ duration: 0.3, delay: i * 0.6, repeat: Infinity, repeatDelay: 2.1 }}
          >
            {k}
          </motion.span>
          {label}
        </motion.div>
      ))}
    </div>
  );
}

export function UndoVisual() {
  return (
    <div className="relative flex h-40 items-center justify-center">
      <motion.div
        className="flex items-center gap-3 rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm shadow-xl"
        animate={{ y: [30, 0, 0, 30], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 3.2, times: [0, 0.15, 0.8, 1], ...loop }}
      >
        <Trash2 className="size-4 text-zinc-500" />
        <span className="text-zinc-300">Task deleted</span>
        <motion.span
          className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-xs font-medium text-white"
          animate={{ backgroundColor: ["rgba(255,255,255,0.1)", "rgba(124,108,255,0.5)", "rgba(255,255,255,0.1)"] }}
          transition={{ duration: 3.2, times: [0, 0.55, 0.7], ...loop }}
        >
          <RotateCcw className="size-3" /> Undo
        </motion.span>
      </motion.div>
    </div>
  );
}

export function PriorityVisual() {
  const rows = [
    ["Overdue · Dec 14", "High", "text-red-300 bg-red-500/15", "text-red-400"],
    ["Due today", "Medium", "text-amber-300 bg-amber-500/15", "text-amber-400"],
    ["Due Fri", "Low", "text-zinc-300 bg-white/5", "text-zinc-500"],
  ];
  return (
    <div className="flex h-40 flex-col justify-center gap-2 px-6">
      {rows.map(([due, p, pill, dueTone], i) => (
        <motion.div
          key={p}
          className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-1.5 text-[11px]"
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 + i * 0.12 }}
        >
          <span className={`rounded-full px-2 py-px ${pill}`}>{p}</span>
          <span className={dueTone}>{due}</span>
        </motion.div>
      ))}
    </div>
  );
}
