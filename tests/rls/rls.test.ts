/**
 * Proves the database itself keeps users apart, using the same public API
 * the browser uses. Requires a running Supabase stack:
 *
 *   npx supabase start
 *   npm run test:rls
 */
import { randomUUID } from "node:crypto";
import { execSync } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

function localEnv() {
  if (process.env.SUPABASE_URL) return process.env as Record<string, string>;
  const out = execSync("npx supabase status -o env", { encoding: "utf8" });
  return Object.fromEntries(
    out
      .split("\n")
      .map((l) => l.match(/^([A-Z_]+)="?(.*?)"?$/))
      .filter(Boolean)
      .map((m) => [m![1], m![2]]),
  );
}

const env = localEnv();
const URL = env.SUPABASE_URL ?? env.API_URL;
const ANON = env.SUPABASE_PUBLISHABLE_KEY ?? env.PUBLISHABLE_KEY;
const ADMIN = env.SUPABASE_SERVICE_ROLE_KEY ?? env.SERVICE_ROLE_KEY;

const admin = createClient<Database>(URL, ADMIN, { auth: { persistSession: false } });
const password = `pw-${randomUUID()}`;
const created: string[] = [];

async function userClient(label: string) {
  const email = `${label}-${randomUUID().slice(0, 8)}@test.local`;
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  created.push(data.user.id);
  const client = createClient<Database>(URL, ANON, { auth: { persistSession: false } });
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  return { client, id: data.user.id };
}

let alice: { client: SupabaseClient<Database>; id: string };
let bob: { client: SupabaseClient<Database>; id: string };
let aliceTaskId: string;

beforeAll(async () => {
  alice = await userClient("alice");
  bob = await userClient("bob");
  const { data, error } = await alice.client.from("tasks").insert({ title: "Alice's secret task" }).select().single();
  if (error) throw error;
  aliceTaskId = data.id;
});

afterAll(async () => {
  // Deleting users cascades to their tasks.
  await Promise.all(created.map((id) => admin.auth.admin.deleteUser(id)));
});

describe("row-level security on public.tasks", () => {
  it("lets a user read their own tasks, with user_id filled in from their session", async () => {
    const { data } = await alice.client.from("tasks").select("*");
    expect(data).toHaveLength(1);
    expect(data![0].user_id).toBe(alice.id);
  });

  it("returns nothing when another user lists all tasks", async () => {
    const { data, error } = await bob.client.from("tasks").select("*");
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("returns nothing when another user asks for the task by id", async () => {
    const { data } = await bob.client.from("tasks").select("*").eq("id", aliceTaskId);
    expect(data).toEqual([]);
  });

  it("blocks another user from updating the task", async () => {
    const { data } = await bob.client.from("tasks").update({ title: "hacked" }).eq("id", aliceTaskId).select();
    expect(data).toEqual([]);
    const { data: check } = await admin.from("tasks").select("title").eq("id", aliceTaskId).single();
    expect(check!.title).toBe("Alice's secret task");
  });

  it("blocks another user from deleting the task", async () => {
    await bob.client.from("tasks").delete().eq("id", aliceTaskId);
    const { count } = await admin.from("tasks").select("*", { count: "exact", head: true }).eq("id", aliceTaskId);
    expect(count).toBe(1);
  });

  it("rejects inserting a task on someone else's behalf", async () => {
    const { error } = await bob.client.from("tasks").insert({ title: "spoofed", user_id: alice.id } as never);
    expect(error?.code).toBe("42501"); // insufficient_privilege: RLS with-check failed
  });

  it("rejects moving your own task to another user", async () => {
    const { data: mine } = await bob.client.from("tasks").insert({ title: "bob's" }).select().single();
    const { error } = await bob.client.from("tasks").update({ user_id: alice.id } as never).eq("id", mine!.id);
    expect(error?.code).toBe("42501");
  });

  it("denies anonymous visitors entirely", async () => {
    const anon = createClient<Database>(URL, ANON, { auth: { persistSession: false } });
    const { error } = await anon.from("tasks").select("*");
    expect(error?.code).toBe("42501");
  });
});

describe("database constraints", () => {
  it("rejects blank titles", async () => {
    const { error } = await alice.client.from("tasks").insert({ title: "   " });
    expect(error?.code).toBe("23514"); // check_violation
  });

  it("stamps completed_at when a task is completed and clears it when reopened", async () => {
    const { data: done } = await alice.client.from("tasks").update({ is_complete: true }).eq("id", aliceTaskId).select().single();
    expect(done!.completed_at).not.toBeNull();
    const { data: reopened } = await alice.client.from("tasks").update({ is_complete: false }).eq("id", aliceTaskId).select().single();
    expect(reopened!.completed_at).toBeNull();
  });
});
