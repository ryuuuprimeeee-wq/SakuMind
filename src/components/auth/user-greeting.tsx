"use client";

import { useAuthUser } from "@/components/auth/auth-user-provider";

/**
 * Rendered on the dashboard. Shows the first name only after the Supabase
 * session resolves, so the server-rendered shell never shows a fake name.
 */
export function UserGreeting() {
  const { user } = useAuthUser();

  if (!user.authenticated) {
    return <>Selamat datang kembali.</>;
  }

  return <>Selamat datang kembali, {user.name.split(/\s+/)[0]}.</>;
}
