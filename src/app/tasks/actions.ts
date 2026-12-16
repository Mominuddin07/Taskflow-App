"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { createClient, getUserId } from "@/lib/supabase/server";

export type ActionResult = { error?: string };

const id = z.uuid();
const priority = z.enum(["low", "medium", "high"]);
const dueDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date")
  .nullable()
  .or(z.literal("").transform(() => null));

const createSchema = z.object({
  title: z.string().trim().min(1, "Give your task a title.").max(200, "Keep titles under 200 characters."),
  priority: priority.default("medium"),
  due_date: dueDate.optional(),
  // Used when undoing a delete, to restore the task exactly as it was.
  is_complete: z.boolean().optional(),
  notes: z.string().max(2000).nullable().optional(),
});

const updateSchema = z
  .object({
    title: createSchema.shape.title,
    priority,
    due_date: dueDate,
    is_complete: z.boolean(),
  })
  .partial();

/**
 * Every action re-checks auth on the server. RLS would block cross-user
 * writes anyway; this just gives a clear error instead of a silent no-op.
 */
async function authed() {
  const supabase = await createClient();
  const userId = await getUserId(supabase);
  return { supabase, userId };
}

function fail(message: string): ActionResult {
  return { error: message };
}

export async function createTask(input: z.input<typeof createSchema>): Promise<ActionResult> {
  const parsed = createSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  const { supabase, userId } = await authed();
  if (!userId) return fail("Your session expired. Please log in again.");

  // user_id is filled in by the column default (auth.uid()) and verified by RLS.
  const { error } = await supabase.from("tasks").insert(parsed.data);
  if (error) return fail("Couldn't save the task. Please try again.");
  refresh();
  return {};
}

export async function updateTask(
  taskId: string,
  patch: z.input<typeof updateSchema>,
): Promise<ActionResult> {
  const parsed = updateSchema.safeParse(patch);
  if (!id.safeParse(taskId).success || !parsed.success) {
    return fail(parsed.error?.issues[0].message ?? "Invalid task.");
  }

  const { supabase, userId } = await authed();
  if (!userId) return fail("Your session expired. Please log in again.");

  const { error, count } = await supabase
    .from("tasks")
    .update(parsed.data, { count: "exact" })
    .eq("id", taskId);
  if (error || count === 0) return fail("Couldn't update the task.");
  refresh();
  return {};
}

export async function deleteTask(taskId: string): Promise<ActionResult> {
  if (!id.safeParse(taskId).success) return fail("Invalid task.");

  const { supabase, userId } = await authed();
  if (!userId) return fail("Your session expired. Please log in again.");

  const { error } = await supabase.from("tasks").delete().eq("id", taskId);
  if (error) return fail("Couldn't delete the task.");
  refresh();
  return {};
}

export async function clearCompleted(): Promise<ActionResult> {
  const { supabase, userId } = await authed();
  if (!userId) return fail("Your session expired. Please log in again.");

  const { error } = await supabase.from("tasks").delete().eq("is_complete", true);
  if (error) return fail("Couldn't clear completed tasks.");
  refresh();
  return {};
}
