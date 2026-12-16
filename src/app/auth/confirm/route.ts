import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Landing point for the link in Supabase's confirmation email.
 * Supports both the default PKCE flow (?code=) and the token-hash template
 * (?token_hash=&type=), then forwards to `next`.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const rawNext = searchParams.get("next") ?? "/tasks";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/tasks";

  const supabase = await createClient();
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
      : { error: new Error("Missing confirmation token") };

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=confirm`);
  }
  return NextResponse.redirect(`${origin}${next}`);
}
