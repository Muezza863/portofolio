"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

function subscribeToTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("theme-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("theme-change", callback);
  };
}

function getIsDarkClient(): boolean {
  return document.documentElement.classList.contains("dark");
}

function getIsDarkServer(): boolean {
  return true;
}

/**
 * Accessible Theme Toggle Button [PRD v2.0]
 * - Default theme is Dark Mode
 * - 44x44px touch target (size="icon"), 0px radius, high contrast border
 * - Persists choice in localStorage ("dark" | "light") without FOUC
 */
export function ThemeToggle() {
  const isDark = useSyncExternalStore(
    subscribeToTheme,
    getIsDarkClient,
    getIsDarkServer
  );

  function toggleTheme() {
    const root = document.documentElement;
    const nextDark = !root.classList.contains("dark");

    if (nextDark) {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
    }

    try {
      localStorage.setItem("theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }

    window.dispatchEvent(new Event("theme-change"));
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <Sun aria-hidden="true" className="size-4" />
      ) : (
        <Moon aria-hidden="true" className="size-4" />
      )}
    </Button>
  );
}
