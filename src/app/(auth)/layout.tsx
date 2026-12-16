import { Logo } from "@/components/logo";
import { Backdrop } from "@/components/marketing/backdrop";
import { AuthShowcase } from "@/components/auth-showcase";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <main className="relative isolate flex flex-col px-6 py-8 sm:px-10">
        <Backdrop intensity={0.6} />
        <Logo />
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">{children}</div>
        </div>
        <p className="text-center text-xs text-zinc-600">Protected by Postgres row-level security</p>
      </main>
      <AuthShowcase />
    </div>
  );
}
