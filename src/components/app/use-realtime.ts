"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export type LiveStatus = "connecting" | "live" | "offline";

/**
 * Subscribes to changes on this user's tasks and re-fetches the server
 * component when anything changes, e.g. from another tab or device.
 */
export function useRealtimeTasks(userId: string) {
  const router = useRouter();
  const [status, setStatus] = useState<LiveStatus>("connecting");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const supabase = createClient();
    const refresh = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => router.refresh(), 250);
    };
    let channel: ReturnType<typeof supabase.channel> | undefined;
    let cancelled = false;

    (async () => {
      // Realtime checks RLS with the user's own token.
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) await supabase.realtime.setAuth(data.session.access_token);
      channel = supabase
        .channel(`tasks:${userId}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "tasks", filter: `user_id=eq.${userId}` }, refresh)
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "tasks", filter: `user_id=eq.${userId}` }, refresh)
        .on("postgres_changes", { event: "DELETE", schema: "public", table: "tasks" }, refresh)
        .subscribe((s) => {
          if (s === "SUBSCRIBED") setStatus("live");
          else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT" || s === "CLOSED") setStatus("offline");
        });
    })();

    return () => {
      cancelled = true;
      clearTimeout(timer.current);
      if (channel) supabase.removeChannel(channel);
    };
  }, [router, userId]);

  return status;
}
