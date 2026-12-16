"use client";

import { motion } from "motion/react";

/** Animated circular checkbox visual: ring fills and the tick draws itself. */
export function CheckCircle({ checked, size = 20 }: { checked: boolean; size?: number }) {
  return (
    <motion.span
      className="relative flex shrink-0 items-center justify-center rounded-full border-2"
      style={{ width: size, height: size }}
      initial={false}
      animate={{
        borderColor: checked ? "rgba(124,108,255,1)" : "rgba(255,255,255,0.22)",
        backgroundColor: checked ? "rgba(124,108,255,1)" : "rgba(124,108,255,0)",
        scale: checked ? [1, 1.25, 1] : 1,
      }}
      transition={{ duration: 0.35 }}
    >
      <svg viewBox="0 0 24 24" className="size-[70%]" fill="none" aria-hidden>
        <motion.path
          d="M5 12.5l4.2 4.2L19 7"
          stroke="white"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          transition={{ duration: 0.3, delay: checked ? 0.08 : 0 }}
        />
      </svg>
      {checked && (
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-brand-400"
          initial={{ scale: 1, opacity: 0.8 }}
          animate={{ scale: 2.2, opacity: 0 }}
          transition={{ duration: 0.6 }}
        />
      )}
    </motion.span>
  );
}
