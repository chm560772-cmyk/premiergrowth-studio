"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (t: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

const LIGHT_TOKENS: Record<string, string> = {
  "--background": "oklch(0.94 0.005 60)",
  "--foreground": "oklch(0.18 0.005 60)",
  "--card": "oklch(0.92 0.006 60)",
  "--card-foreground": "oklch(0.18 0.005 60)",
  "--popover": "oklch(0.93 0.005 60)",
  "--popover-foreground": "oklch(0.18 0.005 60)",
  "--primary": "oklch(0.18 0.005 60)",
  "--primary-foreground": "oklch(0.94 0.005 60)",
  "--secondary": "oklch(0.88 0.006 60)",
  "--secondary-foreground": "oklch(0.18 0.005 60)",
  "--muted": "oklch(0.88 0.005 60)",
  "--muted-foreground": "oklch(0.45 0.01 60)",
  "--border": "oklch(0.80 0.005 60 / 0.5)",
  "--input": "oklch(0.80 0.005 60)",
  "--section-bg": "rgba(236, 235, 231, 0.88)",
  "--section-fg": "#242426",
  "--section-muted": "#6b6b6e",
  "--section-rule": "rgba(36, 36, 38, 0.12)",
  "--section-card-bg": "rgba(36, 36, 38, 0.04)",
  "--section-card-border": "rgba(36, 36, 38, 0.1)",
};

const DARK_TOKENS: Record<string, string> = {
  "--background": "oklch(0.11 0.025 245)",
  "--foreground": "oklch(0.97 0.008 230)",
  "--card": "oklch(0.15 0.025 245)",
  "--card-foreground": "oklch(0.97 0.008 230)",
  "--popover": "oklch(0.13 0.025 245)",
  "--popover-foreground": "oklch(0.97 0.008 230)",
  "--primary": "oklch(0.97 0.008 230)",
  "--primary-foreground": "oklch(0.11 0.025 245)",
  "--secondary": "oklch(0.19 0.025 245)",
  "--secondary-foreground": "oklch(0.97 0.008 230)",
  "--muted": "oklch(0.19 0.022 245)",
  "--muted-foreground": "oklch(0.62 0.025 240)",
  "--border": "oklch(0.22 0.03 245 / 0.5)",
  "--input": "oklch(0.22 0.03 245)",
  "--section-bg": "rgba(28, 28, 40, 0.88)",
  "--section-fg": "#ecebe7",
  "--section-muted": "rgba(236, 235, 231, 0.6)",
  "--section-rule": "rgba(236, 235, 231, 0.12)",
  "--section-card-bg": "rgba(236, 235, 231, 0.05)",
  "--section-card-border": "rgba(236, 235, 231, 0.1)",
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    const saved = localStorage.getItem("premiergrowth-theme") as Theme | null;
    const initial = saved || "light";
    setThemeState(initial);
    applyTheme(initial);
  }, []);

  const applyTheme = (t: Theme) => {
    const root = document.documentElement;
    const tokens = t === "dark" ? DARK_TOKENS : LIGHT_TOKENS;
    Object.entries(tokens).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    root.className = t;
  };

  const setTheme = (t: Theme) => {
    setThemeState(t);
    applyTheme(t);
    localStorage.setItem("premiergrowth-theme", t);
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
