import Link from "next/link";
import { ArrowRight, Database, KeyRound, MousePointerClick, Server } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import {
  InstantVisual,
  LockVisual,
  PriorityVisual,
  RealtimeVisual,
  ShortcutsVisual,
  UndoVisual,
} from "./feature-visuals";

function SectionHeading({ eyebrow, title, body }: { eyebrow: string; title: React.ReactNode; body: string }) {
  return (
    <Reveal className="mx-auto mb-14 max-w-2xl text-center">
      <p className="mb-3 text-sm font-medium text-brand-300">{eyebrow}</p>
      <h2 className="text-gradient text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl">{title}</h2>
      <p className="mt-4 text-zinc-400 text-balance">{body}</p>
    </Reveal>
  );
}

const STACK = ["Next.js 16", "React 19", "TypeScript", "PostgreSQL", "Supabase Auth", "Row-Level Security", "Tailwind CSS v4", "Motion", "Vitest", "GitHub Actions"];

export function StackMarquee() {
  return (
    <div className="mask-fade-x relative overflow-hidden py-2">
      <div className="animate-marquee flex w-max gap-10">
        {[...STACK, ...STACK].map((s, i) => (
          <span key={i} className="text-sm font-medium whitespace-nowrap text-zinc-500">
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

const FEATURES = [
  { title: "Real-time sync", body: "Tick a task on your laptop and watch it update on your phone instantly.", Visual: RealtimeVisual, span: "md:col-span-2" },
  { title: "Private by design", body: "Postgres row-level security means the database itself refuses other users.", Visual: LockVisual, span: "" },
  { title: "Instant everything", body: "Optimistic updates show changes immediately and roll back if anything fails.", Visual: InstantVisual, span: "" },
  { title: "Undo anything", body: "Deleted the wrong task? One click brings it back.", Visual: UndoVisual, span: "" },
  { title: "Keyboard first", body: "Add, search and navigate without touching the mouse.", Visual: ShortcutsVisual, span: "" },
  { title: "Priorities & due dates", body: "Overdue and due-today tasks surface automatically, so nothing slips.", Visual: PriorityVisual, span: "md:col-span-2" },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-28">
      <SectionHeading
        eyebrow="Features"
        title={<>Everything you need. <br className="hidden sm:block" />Nothing you don&apos;t.</>}
        body="A focused set of tools that feel instant and stay out of your way."
      />
      <div className="grid gap-4 md:grid-cols-4">
        {FEATURES.map(({ title, body, Visual, span }, i) => (
          <Reveal key={title} delay={i * 0.06} className={`${span || "md:col-span-2 lg:col-span-1"} ${span ? "" : ""}`}>
            <SpotlightCard className="h-full">
              <div className="border-b border-white/[0.06] bg-gradient-to-b from-white/[0.02] to-transparent">
                <Visual />
              </div>
              <div className="p-5">
                <h3 className="font-medium text-white">{title}</h3>
                <p className="mt-1.5 text-sm text-zinc-400">{body}</p>
              </div>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const POLICY = `create policy "Users can read their own tasks"
  on public.tasks for select
  to authenticated
  using ((select auth.uid()) = user_id);`;

function highlight(sql: string) {
  return sql.split(/(\s+|\(|\)|;|"[^"]*")/).map((tok, i) => {
    const cls = /^"/.test(tok)
      ? "text-emerald-300"
      : /^(create|policy|on|for|select|to|using)$/.test(tok)
        ? "text-brand-300"
        : /^(auth\.uid|user_id|authenticated|public\.tasks)$/.test(tok)
          ? "text-sky-300"
          : "text-zinc-300";
    return (
      <span key={i} className={cls}>
        {tok}
      </span>
    );
  });
}

export function Security() {
  return (
    <section id="security" className="scroll-mt-28">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <p className="mb-3 text-sm font-medium text-brand-300">Security</p>
          <h2 className="text-gradient text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
            Locked at the database, not just the UI.
          </h2>
          <p className="mt-5 text-zinc-400">
            Most apps hide other people&apos;s data in the interface. TaskFlow goes further: every query runs
            through Postgres row-level security, so even a bug in the app can&apos;t leak your tasks.
          </p>
          <ul className="mt-8 space-y-4">
            {[
              [KeyRound, "Signed sessions", "Every request is verified against a signed JWT on the server."],
              [Database, "Row-level security", "Four policies: read, create, update and delete only your own rows."],
              [Server, "Validated twice", "Inputs are checked by Zod on the server and by constraints in Postgres."],
            ].map(([Icon, t, b]) => {
              const I = Icon as typeof KeyRound;
              return (
                <li key={t as string} className="flex gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                    <I className="size-4 text-brand-300" />
                  </span>
                  <div>
                    <p className="font-medium text-white">{t as string}</p>
                    <p className="text-sm text-zinc-400">{b as string}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="glass overflow-hidden">
            <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3 text-xs text-zinc-500">
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="ml-2 font-mono">0001_tasks.sql</span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed">{highlight(POLICY)}</pre>
            <div className="border-t border-white/[0.06] p-5 font-mono text-[12px]">
              <p className="text-zinc-500"># Bob asks the API for every task</p>
              <p className="text-zinc-300">
                GET /rest/v1/tasks <span className="text-zinc-500">→</span>{" "}
                <span className="text-emerald-300">[]</span>
              </p>
              <p className="mt-2 text-zinc-500"># Bob tries to delete everything</p>
              <p className="text-zinc-300">
                DELETE /rest/v1/tasks <span className="text-zinc-500">→</span>{" "}
                <span className="text-emerald-300">0 rows affected</span>
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const STEPS = [
  { Icon: MousePointerClick, title: "You click", body: "The UI updates instantly with an optimistic change." },
  { Icon: Server, title: "Server action runs", body: "Next.js verifies your session and validates the input." },
  { Icon: Database, title: "Postgres enforces", body: "RLS checks ownership, then real-time pushes the change to your other devices." },
];

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-28">
      <SectionHeading
        eyebrow="How it works"
        title="From click to database in milliseconds."
        body="A modern full-stack architecture: React Server Components, Server Actions, and Postgres with row-level security."
      />
      <div className="relative grid gap-4 md:grid-cols-3">
        <div aria-hidden className="absolute top-12 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-transparent via-brand-400/40 to-transparent md:block" />
        {STEPS.map(({ Icon, title, body }, i) => (
          <Reveal key={title} delay={i * 0.12}>
            <div className="relative flex flex-col items-center text-center">
              <span className="relative mb-5 flex size-24 items-center justify-center rounded-3xl border border-white/10 bg-ink-900">
                <span className="absolute inset-0 rounded-3xl bg-gradient-to-b from-brand-500/20 to-transparent" />
                <Icon className="relative size-8 text-brand-300" />
                <span className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full border border-white/10 bg-ink-850 font-mono text-xs text-zinc-400">
                  {i + 1}
                </span>
              </span>
              <h3 className="font-medium text-white">{title}</h3>
              <p className="mt-1.5 max-w-xs text-sm text-zinc-400">{body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <Reveal>
      <section className="relative overflow-hidden rounded-3xl border border-white/10 px-6 py-20 text-center">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(124,108,255,0.28),transparent_65%)]" />
        <div aria-hidden className="bg-grid absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
        <h2 className="text-gradient mx-auto max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
          Your clearest week starts now.
        </h2>
        <p className="mx-auto mt-4 max-w-md text-zinc-400">Create an account in seconds. Your first task is one keystroke away.</p>
        <Link href="/signup" className="btn-primary group mt-8 h-11 px-6 text-[15px]">
          Get started free
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </Link>
      </section>
    </Reveal>
  );
}
