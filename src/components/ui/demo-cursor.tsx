"use client";

import { AnimatePresence, motion } from "motion/react";

/** A macOS-style pointer that glides with an easing curve and shows a ripple when it clicks. */
export function DemoCursor({ x, y, clicking, visible }: { x: number; y: number; clicking: boolean; visible: boolean }) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-30"
      initial={false}
      animate={{ x, y, opacity: visible ? 1 : 0 }}
      transition={{
        x: { type: "spring", stiffness: 70, damping: 16, mass: 0.9 },
        y: { type: "spring", stiffness: 70, damping: 16, mass: 0.9 },
        opacity: { duration: 0.3 },
      }}
    >
      <AnimatePresence>
        {clicking && (
          <motion.span
            key="ripple"
            className="absolute -top-4 -left-4 size-8 rounded-full border-2 border-brand-300 bg-brand-400/20"
            initial={{ scale: 0.3, opacity: 0.9 }}
            animate={{ scale: 1.4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
      <motion.svg
        width="22"
        height="26"
        viewBox="0 0 22 26"
        className="drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)]"
        animate={{ scale: clicking ? 0.82 : 1 }}
        transition={{ type: "spring", stiffness: 600, damping: 20 }}
        style={{ transformOrigin: "2px 2px" }}
      >
        <path
          d="M2 1.5 L2 20.5 L7 15.8 L10.4 23.6 L13.8 22.1 L10.5 14.5 L17.4 14.5 Z"
          fill="white"
          stroke="#111"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </motion.svg>
    </motion.div>
  );
}
