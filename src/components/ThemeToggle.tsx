"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

const STORAGE_KEY = "arise-theme";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  window.addEventListener("storage", onChange);
  window.addEventListener("arise-theme-change", onChange);
  media.addEventListener("change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("arise-theme-change", onChange);
    media.removeEventListener("change", onChange);
  };
};

function readStoredTheme(): "dark" | "light" | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    return null;
  }
}

const getTheme = () => {
  const saved = readStoredTheme();
  return saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
};

function syncDocumentTheme(dark: boolean, stored: "dark" | "light" | null) {
  document.documentElement.classList.toggle("dark", dark);
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", stored ?? "light dark");
  }
}

export default function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, getTheme, () => false);

  useEffect(() => {
    syncDocumentTheme(dark, readStoredTheme());
  }, [dark]);

  function toggleTheme() {
    const nextDark = !dark;
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const nextStored: "dark" | "light" | null = nextDark === systemDark ? null : nextDark ? "dark" : "light";
    syncDocumentTheme(nextDark, nextStored);
    try {
      if (nextStored === null) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, nextStored);
      }
    } catch {
      // Storage may be unavailable in restricted contexts; theme still applies for this session.
    }
    window.dispatchEvent(new Event("arise-theme-change"));
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
      title={`Switch to ${dark ? "light" : "dark"} mode`}
      className="theme-toggle inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[#FF2A6D] hover:text-[#FF2A6D]"
    >
      {dark ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );
}
