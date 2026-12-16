"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronsUpDown, Keyboard, LogOut } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";

export function UserMenu({ email, onShortcuts }: { email: string; onShortcuts: () => void }) {
  const [open, setOpen] = useState(false);
  const initial = email.charAt(0).toUpperCase() || "?";
  return (
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="glass absolute right-0 bottom-full left-0 mb-2 p-1.5"
          >
            <button onClick={() => (setOpen(false), onShortcuts())} className="btn-ghost w-full justify-start">
              <Keyboard className="size-4" /> Keyboard shortcuts <span className="kbd ml-auto">?</span>
            </button>
            <form action={signOut}>
              <button className="btn-ghost w-full justify-start hover:!text-red-300">
                <LogOut className="size-4" /> Sign out
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2 text-left transition hover:bg-white/[0.05]"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-sky-glow text-sm font-semibold text-white">
          {initial}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-zinc-200">{email.split("@")[0]}</span>
          <span className="block truncate text-xs text-zinc-500">{email}</span>
        </span>
        <ChevronsUpDown className="size-4 text-zinc-500" />
      </button>
    </div>
  );
}
