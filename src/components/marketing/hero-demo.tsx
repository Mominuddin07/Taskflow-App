"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { CalendarDays, Flag, Plus, Sparkles } from "lucide-react";
import { CheckCircle } from "@/components/ui/check-circle";
import { ProgressRing } from "@/components/ui/progress-ring";
import { DemoCursor } from "@/components/ui/demo-cursor";

type DemoTask = { id: number; title: string; tag: string; tone: "red" | "amber" | "zinc"; due: string };

const SEED: DemoTask[] = [
  { id: 1, title: "Ship landing page redesign", tag: "High", tone: "red", due: "Today" },
  { id: 2, title: "Review pull request #42", tag: "Medium", tone: "amber", due: "Today" },
  { id: 3, title: "Write RLS integration tests", tag: "High", tone: "red", due: "Tomorrow" },
  { id: 4, title: "Plan sprint retro", tag: "Low", tone: "zinc", due: "Fri" },
];
const NEW_TITLE = "Prep system design interview";
const INCOMING: DemoTask = { id: 5, title: NEW_TITLE, tag: "High", tone: "red", due: "Mon" };

const TONE = {
  red: "bg-red-500/15 text-red-300 ring-red-500/20",
  amber: "bg-amber-500/15 text-amber-300 ring-amber-500/20",
  zinc: "bg-white/5 text-zinc-300 ring-white/10",
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Position of `el` inside `root` in layout pixels (ignores CSS transforms like the 3D tilt). */
function offsetWithin(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2 };
}

/** A self-playing mock of the real app: a pointer clicks, types and completes tasks in a loop. */
export function HeroDemo() {
  const [tasks, setTasks] = useState(SEED);
  const [done, setDone] = useState<number[]>([]);
  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);
  const [cursor, setCursor] = useState({ x: 520, y: 360, clicking: false, visible: false });
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    const el = (sel: string) => stage.current?.querySelector<HTMLElement>(`[data-demo="${sel}"]`) ?? null;
    const moveTo = async (sel: string, dx = 4, dy = 4, wait = 900) => {
      const target = el(sel);
      if (!target || !stage.current) return;
      const p = offsetWithin(target, stage.current);
      setCursor((c) => ({ ...c, x: p.x + dx, y: p.y + dy, visible: true }));
      await sleep(wait);
    };
    const click = async () => {
      setCursor((c) => ({ ...c, clicking: true }));
      await sleep(160);
      setCursor((c) => ({ ...c, clicking: false }));
    };

    (async () => {
      await sleep(1200);
      while (alive) {
        await moveTo("check-2");
        await click();
        setDone((d) => [...d, 2]);
        await sleep(700);

        await moveTo("input", -60, 2);
        await click();
        setFocused(true);
        for (const ch of NEW_TITLE) {
          if (!alive) return;
          setDraft((d) => d + ch);
          await sleep(45 + Math.random() * 70);
        }
        await sleep(300);
        await moveTo("add", 0, 2, 700);
        await click();
        setTasks((t) => [INCOMING, ...t]);
        setDraft("");
        setFocused(false);
        await sleep(900);

        for (const id of [1, 4, 5]) {
          if (!alive) return;
          await moveTo(`check-${id}`, 4, 4, 800);
          await click();
          setDone((d) => [...d, id]);
          await sleep(500);
        }

        setCursor((c) => ({ ...c, x: c.x + 120, y: c.y + 80 }));
        await sleep(2200);
        setCursor((c) => ({ ...c, visible: false }));
        await sleep(400);
        setTasks(SEED);
        setDone([]);
        await sleep(1200);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 20%"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [22, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);

  const sorted = [...tasks].sort((a, b) => Number(done.includes(a.id)) - Number(done.includes(b.id)));
  const pct = Math.round((done.length / tasks.length) * 100);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-4xl [perspective:1400px]">
      <div aria-hidden className="absolute inset-x-10 -top-10 -bottom-10 rounded-[40px] bg-gradient-to-b from-brand-500/30 via-sky-glow/10 to-transparent blur-3xl" />
      <motion.div
        ref={stage}
        style={{ rotateX, scale }}
        className="glass relative overflow-hidden rounded-2xl p-0 select-none"
        aria-label="Animated preview of the TaskFlow app"
        role="img"
      >
        <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
          <div className="mx-auto flex items-center gap-2 rounded-md bg-white/[0.04] px-3 py-1 text-xs text-zinc-500">
            taskflow.app/tasks
          </div>
        </div>

        <div className="grid gap-0 sm:grid-cols-[180px_1fr]">
          <aside className="hidden space-y-1 border-r border-white/[0.06] p-3 text-sm sm:block">
            {["Inbox", "Today", "Upcoming", "Completed"].map((v, i) => (
              <div
                key={v}
                className={`flex items-center justify-between rounded-md px-2.5 py-1.5 ${
                  i === 1 ? "bg-white/[0.07] text-white" : "text-zinc-500"
                }`}
              >
                {v}
                <span className="text-xs tabular-nums opacity-60">{[tasks.length, 3, 2, done.length][i]}</span>
              </div>
            ))}
          </aside>

          <div className="p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-500">Good morning, Alice</p>
                <p className="text-lg font-semibold text-white">Today</p>
              </div>
              <div className="relative flex items-center">
                <ProgressRing value={pct} size={48} stroke={4} />
                <span className="absolute inset-0 flex items-center justify-center text-[11px] font-medium tabular-nums">
                  {pct}%
                </span>
              </div>
            </div>

            <div
              className={`mb-3 flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition ${
                focused ? "border-brand-400/60 bg-white/[0.05] ring-4 ring-brand-500/15" : "border-white/[0.07] bg-white/[0.02]"
              }`}
            >
              <Plus className="size-4 text-zinc-500" />
              <span data-demo="input" className="flex-1 truncate py-0.5">
                {draft ? (
                  <span className="text-zinc-100">{draft}</span>
                ) : (
                  <span className="text-zinc-500">Add a task…</span>
                )}
                {focused && <span className="ml-px inline-block h-4 w-px translate-y-0.5 animate-pulse bg-brand-300" />}
              </span>
              <span
                data-demo="add"
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  draft ? "bg-brand-500 text-white" : "bg-white/[0.05] text-zinc-500"
                }`}
              >
                Add
              </span>
            </div>

            <motion.ul layout className="space-y-2">
              <AnimatePresence initial={false}>
                {sorted.map((t) => {
                  const isDone = done.includes(t.id);
                  return (
                    <motion.li
                      layout
                      key={t.id}
                      initial={{ opacity: 0, y: -12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2.5"
                    >
                      <span data-demo={`check-${t.id}`}>
                        <CheckCircle checked={isDone} size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={`truncate text-sm transition ${isDone ? "text-zinc-500 line-through" : "text-zinc-100"}`}>
                          {t.title}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-[11px]">
                          <span className={`inline-flex items-center gap-1 rounded-full px-1.5 py-px ring-1 ${TONE[t.tone]}`}>
                            <Flag className="size-2.5" /> {t.tag}
                          </span>
                          <span className="inline-flex items-center gap-1 text-zinc-500">
                            <CalendarDays className="size-3" /> {t.due}
                          </span>
                        </div>
                      </div>
                      {t.id === INCOMING.id && !isDone && (
                        <span className="hidden items-center gap-1 rounded-full bg-sky-glow/15 px-2 py-0.5 text-[10px] text-sky-300 sm:inline-flex">
                          <Sparkles className="size-3" /> synced live
                        </span>
                      )}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </motion.ul>
          </div>
        </div>

        <DemoCursor {...cursor} />
      </motion.div>
    </div>
  );
}
