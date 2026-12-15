"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type ThemeMode = "dark" | "light" | "system";
type Accent = "teal" | "violet" | "blue" | "cyan" | "emerald" | "rose";

type ThemeContextValue = {
  theme: ThemeMode;
  accent: Accent;
  resolvedTheme: "dark" | "light";
  setTheme: (theme: ThemeMode) => void;
  setAccent: (accent: Accent) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_KEY = "sakumind-theme";
const ACCENT_KEY = "sakumind-accent";

const ACCENTS: Accent[] = ["teal", "violet", "blue", "cyan", "emerald", "rose"];

function resolveTheme(theme: ThemeMode): "dark" | "light" {
  if (theme === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return theme;
}

function applyTheme(theme: ThemeMode, accent: Accent) {
  const root = document.documentElement;
  const resolved = resolveTheme(theme);
  root.dataset.theme = resolved;
  root.dataset.accent = accent;
  root.classList.toggle("dark", resolved === "dark");
  root.classList.toggle("light", resolved === "light");
  root.style.colorScheme = resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window === "undefined") return "light";
    const stored = window.localStorage.getItem(THEME_KEY);
    return stored === "light" || stored === "system" || stored === "dark" ? stored : "light";
  });
  const [accent, setAccentState] = useState<Accent>(() => {
    if (typeof window === "undefined") return "teal";
    const stored = window.localStorage.getItem(ACCENT_KEY) as Accent | null;
    return stored && ACCENTS.includes(stored) ? stored : "teal";
  });
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  const resolvedTheme: "dark" | "light" = theme === "system" ? (systemPrefersDark ? "dark" : "light") : theme;

  useEffect(() => {
    applyTheme(theme, accent);
  }, [theme, accent, systemPrefersDark]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setSystemPrefersDark(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      accent,
      resolvedTheme,
      setTheme: (next) => {
        setThemeState(next);
        window.localStorage.setItem(THEME_KEY, next);
      },
      setAccent: (next) => {
        setAccentState(next);
        window.localStorage.setItem(ACCENT_KEY, next);
      },
    }),
    [theme, accent, resolvedTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
