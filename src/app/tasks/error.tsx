"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function TasksError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl border border-red-500/25 bg-red-500/10">
        <AlertTriangle className="size-6 text-red-300" />
      </span>
      <h1 className="text-xl font-semibold text-white">Something went wrong</h1>
      <p className="text-sm text-zinc-400">We couldn&apos;t load your tasks. Your data is safe.</p>
      <button onClick={reset} className="btn-primary"><RotateCcw className="size-4" /> Try again</button>
    </main>
  );
}
