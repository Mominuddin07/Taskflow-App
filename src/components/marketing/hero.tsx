"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Code2, Sparkles } from "lucide-react";

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 16, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.8, delay, ease: [0.21, 0.47, 0.32, 0.98] as const },
});

export function Hero() {
  return (
    <div className="flex flex-col items-center text-center">
      <motion.a
        {...fade(0)}
        href="#features"
        className="group mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pr-3 pl-1 text-xs text-zinc-300 backdrop-blur transition hover:border-white/20"
      >
        <span className="inline-flex items-center gap-1 rounded-full bg-brand-500/20 px-2 py-0.5 font-medium text-brand-300">
          <Sparkles className="size-3" /> New
        </span>
        Real-time sync across every device
        <ArrowRight className="size-3 transition group-hover:translate-x-0.5" />
      </motion.a>

      <motion.h1
        {...fade(0.1)}
        className="text-gradient max-w-4xl text-5xl leading-[1.05] font-semibold tracking-[-0.04em] text-balance sm:text-7xl"
      >
        Get things done. <br className="hidden sm:block" />
        <span className="text-brand-gradient">Beautifully private.</span>
      </motion.h1>

      <motion.p {...fade(0.2)} className="mt-6 max-w-xl text-base text-zinc-400 text-balance sm:text-lg">
        TaskFlow is a fast, focused task manager with instant updates, live sync, and database-level
        privacy. Your tasks are yours, and nobody else can see them.
      </motion.p>

      <motion.div {...fade(0.3)} className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link href="/signup" className="btn-primary group h-11 px-6 text-[15px]">
          Start for free
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </Link>
        <a href="#how" className="btn-secondary h-11 px-6 text-[15px]">
          <Code2 className="size-4" /> See how it&apos;s built
        </a>
      </motion.div>
      <motion.p {...fade(0.4)} className="mt-4 text-xs text-zinc-500">
        Free forever · No credit card · Sign up in 10 seconds
      </motion.p>
    </div>
  );
}
