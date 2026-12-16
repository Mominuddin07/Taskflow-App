"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, MailCheck } from "lucide-react";
import { login, signup, type AuthState } from "@/app/(auth)/actions";
import { Spinner } from "./spinner";

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const STRENGTH = [
  ["Too short", "bg-red-500"],
  ["Weak", "bg-red-400"],
  ["Okay", "bg-amber-400"],
  ["Good", "bg-emerald-400"],
  ["Strong", "bg-emerald-400"],
] as const;

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const isLogin = mode === "login";
  const params = useSearchParams();
  const [state, action, pending] = useActionState<AuthState, FormData>(isLogin ? login : signup, {});
  const [show, setShow] = useState(false);
  const [pw, setPw] = useState("");
  const confirmFailed = params.get("error") === "confirm";
  const error = state.error ?? (confirmFailed ? "That confirmation link is invalid or expired. Try again." : null);
  const s = strength(pw);

  if (state.message) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="space-y-5 text-center">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 15, delay: 0.1 }}
          className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-brand-400/30 bg-brand-500/15 shadow-[0_0_40px_-8px_rgba(124,108,255,0.8)]"
        >
          <MailCheck className="size-7 text-brand-300" />
        </motion.div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Check your inbox</h1>
        <p className="text-sm text-zinc-400">{state.message}</p>
        <Link href="/login" className="btn-secondary w-full">Back to log in</Link>
      </motion.div>
    );
  }

  return (
    <motion.form
      action={action}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white">
          {isLogin ? "Welcome back" : "Create your account"}
        </h1>
        <p className="text-sm text-zinc-400">
          {isLogin ? "Log in to pick up where you left off." : "Free forever. Ready in ten seconds."}
        </p>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-start gap-2 overflow-hidden rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2.5 text-sm text-red-300"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
          </motion.p>
        )}
      </AnimatePresence>

      <input type="hidden" name="next" value={params.get("next") ?? "/tasks"} />

      <div className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-zinc-300">Email</span>
          <span className="relative block">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              defaultValue={state.email}
              className="input h-11 pl-10"
              placeholder="you@example.com"
            />
          </span>
        </label>

        <label className="block space-y-1.5">
          <span className="flex items-center justify-between text-sm font-medium text-zinc-300">Password</span>
          <span className="relative block">
            <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
            <input
              name="password"
              type={show ? "text" : "password"}
              required
              minLength={8}
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              className="input h-11 pr-10 pl-10"
              placeholder={isLogin ? "Your password" : "At least 8 characters"}
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-zinc-500 hover:text-zinc-200"
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </span>
        </label>

        {!isLogin && pw.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-1.5">
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                  <span
                    className={`block h-full rounded-full transition-all duration-300 ${STRENGTH[s][1]}`}
                    style={{ width: i < s ? "100%" : "0%" }}
                  />
                </span>
              ))}
            </div>
            <p className="text-xs text-zinc-500">Password strength: <span className="text-zinc-300">{STRENGTH[s][0]}</span></p>
          </motion.div>
        )}
      </div>

      <button type="submit" disabled={pending} className="btn-primary group h-11 w-full text-[15px]">
        {pending ? <Spinner /> : null}
        {isLogin ? "Log in" : "Create account"}
        {!pending && <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />}
      </button>

      <p className="text-center text-sm text-zinc-500">
        {isLogin ? "New to TaskFlow? " : "Already have an account? "}
        <Link href={isLogin ? "/signup" : "/login"} className="font-medium text-brand-300 hover:text-brand-400">
          {isLogin ? "Create an account" : "Log in"}
        </Link>
      </p>
    </motion.form>
  );
}
