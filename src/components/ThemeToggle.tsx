"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type ThemeToggleProps = {
  className?: string;
  size?: "sm" | "md";
};

export function ThemeToggle({ className, size = "md" }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const dim = size === "sm" ? "h-11 w-11" : "h-10 w-10";
  const icon = size === "sm" ? "h-4 w-4" : "h-4 w-4";

  function toggle() {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={mounted && resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "trust-icon-btn flex items-center justify-center rounded-full transition-colors",
        dim,
        className,
      )}
    >
      {!mounted ? (
        <Moon className={cn(icon, "text-trust-muted")} />
      ) : resolvedTheme === "dark" ? (
        <Sun className={cn(icon, "text-amber-400")} />
      ) : (
        <Moon className={cn(icon, "text-trust-muted")} />
      )}
    </button>
  );
}