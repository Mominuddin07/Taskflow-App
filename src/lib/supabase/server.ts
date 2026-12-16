import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { io } from "next/cache";
import type { Database } from "@/lib/database.types";
import { supabaseEnv } from "./env";

/** A Supabase client bound to the current request's auth cookies. Create one per request. */
export async function createClient() {
  const cookieStore = await cookies();
  // Supabase checks token expiry with Date.now(); tell Next this is per-request
  // work so it never runs while prerendering the static shell (Cache Components).
  await io();
  const { url, key } = supabaseEnv();

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // Safe to ignore: the proxy refreshes the session on every request.
        }
      },
    },
  });
}

/**
 * Returns the signed-in user's id, verified against the JWT signature
 * (getClaims), or null. Never trust getSession() on the server.
 */
export async function getUserId(
  supabase: Awaited<ReturnType<typeof createClient>>,
) {
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ?? null;
}
