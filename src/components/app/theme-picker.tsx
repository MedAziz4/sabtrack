"use client";

import { useEffect, useState } from "react";

type Theme = "dark" | "light";

export function ThemePicker() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const saved = window.localStorage.getItem("subtrack-theme");
    const initial: Theme = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.classList.toggle("light", initial === "light");
  }, []);

  function chooseTheme(nextTheme: Theme) {
    setTheme(nextTheme);
    window.localStorage.setItem("subtrack-theme", nextTheme);
    document.documentElement.classList.toggle("light", nextTheme === "light");
  }

  return (
    <div className="flex gap-2" role="group" aria-label="Choisir le thème">
      {(["dark", "light"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={theme === option}
          onClick={() => chooseTheme(option)}
          className={`rounded-lg border px-3 py-2 text-sm transition-colors ${theme === option ? "border-brand-green bg-brand-green/15 text-brand-green-light" : "border-brand-border text-brand-text-muted hover:text-white"}`}
        >
          {option === "dark" ? "Sombre" : "Clair"}
        </button>
      ))}
    </div>
  );
}
