import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/database.types";
import { supabaseEnv } from "./env";

const PROTECTED = ["/tasks"];
const AUTH_PAGES = ["/login", "/signup"];

/**
 * Runs before every page request: refreshes an expiring session (writing the
 * new cookies to both the request and the response) and does an optimistic
 * redirect. The real security boundary is still RLS + the server-side check.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = supabaseEnv();

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // Do not put code between createServerClient and getClaims().
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);
  const path = request.nextUrl.pathname;

  const redirectTo = (pathname: string, keepNext = false) => {
    const target = request.nextUrl.clone();
    target.pathname = pathname;
    target.search = keepNext ? `?next=${encodeURIComponent(path)}` : "";
    const redirect = NextResponse.redirect(target);
    // Carry over any refreshed auth cookies.
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  };

  if (!signedIn && PROTECTED.some((p) => path.startsWith(p))) {
    return redirectTo("/login", true);
  }
  if (signedIn && AUTH_PAGES.includes(path)) {
    return redirectTo("/tasks");
  }
  return response;
}
