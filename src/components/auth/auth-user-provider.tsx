"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  workspace: string;
  authenticated: boolean;
};

const placeholderUser: AuthUser = {
  id: "pending",
  name: "",
  email: "",
  workspace: "Ruang kerja Anda",
  authenticated: false,
};

type AuthUserContextValue = {
  user: AuthUser;
  signOut: () => Promise<void>;
};

const AuthUserContext = createContext<AuthUserContextValue>({
  user: placeholderUser,
  signOut: async () => {},
});

function displayName(name: string | undefined, email: string | undefined) {
  const trimmed = name?.trim();
  if (trimmed) return trimmed;
  if (email) return email.split("@")[0];
  return "Pengguna";
}

function workspaceName(name: string) {
  const first = name.split(/\s+/).filter(Boolean)[0] ?? name;
  return `Ruang kerja ${first}`;
}

export function AuthUserProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser>(placeholderUser);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (!active || !data.user) return;

      const name = displayName(
        data.user.user_metadata?.full_name as string | undefined,
        data.user.email,
      );

      setUser({
        id: data.user.id,
        name,
        email: data.user.email ?? "",
        workspace: workspaceName(name),
        authenticated: true,
      });
    });

    return () => {
      active = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase?.auth.signOut();
    router.replace("/login");
    router.refresh();
  }, [router]);

  const value = useMemo(() => ({ user, signOut }), [user, signOut]);

  return <AuthUserContext.Provider value={value}>{children}</AuthUserContext.Provider>;
}

export function useAuthUser() {
  return useContext(AuthUserContext);
}

export { isSupabaseConfigured };
