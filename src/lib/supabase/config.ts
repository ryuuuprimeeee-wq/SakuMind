const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export type SupabaseEnv = {
  url: string;
  anonKey: string;
};

/** True when both public Supabase values are present. Safe to read on the client. */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/**
 * Returns the public Supabase configuration, or null when the project has not
 * been connected yet. Callers fall back to demo mode or show setup guidance.
 */
export function getSupabaseEnv(): SupabaseEnv | null {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  return { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY };
}
