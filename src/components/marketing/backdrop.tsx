/** Animated aurora blobs + fading grid. Pure CSS, so it costs nothing on the main thread. */
export function Backdrop({ intensity = 1 }: { intensity?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="bg-grid mask-radial absolute inset-0" />
      <div style={{ opacity: 0.55 * intensity }} className="absolute inset-0">
        <div className="animate-aurora absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-brand-500/40 blur-[120px]" />
        <div
          className="animate-aurora absolute -top-20 left-[15%] h-[380px] w-[480px] rounded-full bg-sky-glow/30 blur-[120px]"
          style={{ animationDelay: "-6s" }}
        />
        <div
          className="animate-aurora absolute top-10 right-[10%] h-[340px] w-[420px] rounded-full bg-fuchsia-500/20 blur-[120px]"
          style={{ animationDelay: "-12s" }}
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-950 to-transparent" />
    </div>
  );
}
