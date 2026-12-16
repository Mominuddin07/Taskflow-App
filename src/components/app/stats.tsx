"use client";

import { useEffect } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { AlertTriangle, CheckCheck, Sun } from "lucide-react";
import { ProgressRing } from "@/components/ui/progress-ring";

function Counter({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v));
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.8, ease: "easeOut" });
    return c.stop;
  }, [mv, value]);
  return <motion.span>{rounded}</motion.span>;
}

export function Stats({ pct, today, overdue, completed }: { pct: number; today: number; overdue: number; completed: number }) {
  const cards = [
    { label: "Due today", value: today, Icon: Sun, tone: "text-amber-300", glow: "from-amber-500/10" },
    { label: "Overdue", value: overdue, Icon: AlertTriangle, tone: "text-red-300", glow: "from-red-500/10" },
    { label: "Completed", value: completed, Icon: CheckCheck, tone: "text-emerald-300", glow: "from-emerald-500/10" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative col-span-2 flex items-center gap-4 overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-brand-500/15 via-white/[0.02] to-transparent p-4 md:col-span-1"
      >
        <div className="relative">
          <ProgressRing value={pct} size={58} stroke={5} />
          <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums text-white">
            <Counter value={pct} />%
          </span>
        </div>
        <div>
          <p className="text-xs text-zinc-400">Progress</p>
          <p className="text-sm font-medium text-white">{pct === 100 ? "All done!" : pct >= 50 ? "Over halfway" : "Keep going"}</p>
        </div>
      </motion.div>
      {cards.map(({ label, value, Icon, tone, glow }, i) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 * (i + 1) }}
          className={`rounded-2xl border border-white/[0.07] bg-gradient-to-br ${glow} to-transparent p-4`}
        >
          <div className="flex items-center justify-between text-xs text-zinc-400">
            {label}
            <Icon className={`size-4 ${tone}`} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-white">
            <Counter value={value} />
          </p>
        </motion.div>
      ))}
    </div>
  );
}
