import { Navbar } from "@/components/marketing/navbar";
import { Hero } from "@/components/marketing/hero";
import { HeroDemo } from "@/components/marketing/hero-demo";
import { Backdrop } from "@/components/marketing/backdrop";
import { Features, FinalCta, HowItWorks, Security, StackMarquee } from "@/components/marketing/sections";
import { LogoMark } from "@/components/logo";
import { CursorGlow } from "@/components/marketing/cursor-glow";

export default function Home() {
  return (
    <div className="relative isolate overflow-x-clip">
      <Navbar />
      <Backdrop />
      <CursorGlow />

      <main className="mx-auto w-full max-w-6xl space-y-32 px-4 pt-36 pb-24 sm:pt-44">
        <div className="space-y-20">
          <Hero />
          <HeroDemo />
          <div className="space-y-4 text-center">
            <p className="text-xs tracking-wider text-zinc-500 uppercase">Built with a modern, production-grade stack</p>
            <StackMarquee />
          </div>
        </div>
        <Features />
        <Security />
        <HowItWorks />
        <FinalCta />
      </main>

      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-zinc-500 sm:flex-row">
          <div className="flex items-center gap-2">
            <LogoMark className="size-5" /> TaskFlow
          </div>
          <p>A portfolio project · Next.js · Supabase · Postgres</p>
        </div>
      </footer>
    </div>
  );
}
