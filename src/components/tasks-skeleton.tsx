export function TasksSkeleton() {
  return (
    <div className="flex min-h-dvh" aria-busy="true" aria-label="Loading tasks">
      <aside className="hidden w-64 shrink-0 space-y-2 border-r border-white/[0.06] bg-ink-900/60 p-4 lg:block">
        <div className="mb-6 h-8 w-32 animate-pulse rounded-lg bg-white/[0.06]" />
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-9 animate-pulse rounded-lg bg-white/[0.04]" />
        ))}
      </aside>
      <div className="flex-1">
        <div className="h-16 border-b border-white/[0.06]" />
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-8">
          <div className="space-y-2">
            <div className="h-4 w-48 animate-pulse rounded bg-white/[0.06]" />
            <div className="h-8 w-40 animate-pulse rounded bg-white/[0.08]" />
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-[90px] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]" />
            ))}
          </div>
          <div className="h-14 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]" />
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl border border-white/[0.06] p-4">
              <div className="size-5 rounded-full bg-white/[0.08]" />
              <div className="h-4 animate-pulse rounded bg-white/[0.06]" style={{ width: `${65 - i * 10}%` }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
