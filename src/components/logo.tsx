import Link from "next/link";

export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <span
      className={`relative flex items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-sky-glow shadow-[0_0_20px_-4px_rgba(124,108,255,0.8)] ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-[60%] text-white" fill="none" aria-hidden>
        <path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 font-semibold tracking-tight text-white">
      <LogoMark />
      TaskFlow
    </Link>
  );
}
