import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/app/app-shell";
import { TasksSkeleton } from "@/components/tasks-skeleton";

export const metadata = { title: "My tasks · TaskFlow" };

export default function TasksPage() {
  return (
    <Suspense fallback={<TasksSkeleton />}>
      <Tasks />
    </Suspense>
  );
}

/** Server Component: verifies the user and fetches their tasks before any HTML is sent. */
async function Tasks() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login?next=/tasks");

  // No user filter needed: RLS only ever returns this user's rows.
  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error("Couldn't load tasks. Has the database migration been run?");

  return <AppShell tasks={tasks} email={String(auth.claims.email ?? "")} userId={auth.claims.sub} />;
}
