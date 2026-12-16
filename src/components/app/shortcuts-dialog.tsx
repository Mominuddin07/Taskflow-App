"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

const ROWS = [
  ["N", "New task"],
  ["/", "Search tasks"],
  ["1 – 5", "Switch view"],
  ["Esc", "Close / cancel"],
  ["?", "Show this help"],
];

export function ShortcutsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Keyboard shortcuts"
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="glass w-full max-w-sm bg-ink-900/90 p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-medium text-white">Keyboard shortcuts</h2>
              <button onClick={onClose} className="icon-btn" aria-label="Close"><X className="size-4" /></button>
            </div>
            <ul className="space-y-2.5">
              {ROWS.map(([k, label]) => (
                <li key={k} className="flex items-center justify-between text-sm text-zinc-300">
                  {label}
                  <span className="kbd h-6 px-2 text-xs">{k}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
