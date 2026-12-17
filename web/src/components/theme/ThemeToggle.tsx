"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";

export function ThemeToggle() {
  const { resolved, cycle } = useTheme();
  const isLight = resolved === "light";
  const label = isLight ? "Switch to dark mode" : "Switch to light mode";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={cycle}
      aria-label={label}
      title={label}
    >
      {isLight ? <Moon size={20} strokeWidth={1.8} aria-hidden /> : <Sun size={20} strokeWidth={1.8} aria-hidden />}
    </button>
  );
}
