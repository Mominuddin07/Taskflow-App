import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";
import { supabaseEnv } from "./env";

let client: ReturnType<typeof createBrowserClient<Database>> | undefined;

/** Browser-side Supabase client (one per tab). Used only for the real-time subscription. */
export function createClient() {
  const { url, key } = supabaseEnv();
  client ??= createBrowserClient<Database>(url, key);
  return client;
}
