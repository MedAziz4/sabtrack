"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const light = document.documentElement.classList.contains("light");
    setIsLight(light);
  }, []);

  function toggleTheme() {
    const nextIsLight = !document.documentElement.classList.contains("light");
    document.documentElement.classList.toggle("light", nextIsLight);
    window.localStorage.setItem("subtrack-theme", nextIsLight ? "light" : "dark");
    setIsLight(nextIsLight);
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Activer le mode ${isLight ? "sombre" : "clair"}`}
      aria-pressed={isLight}
      title={`Mode ${isLight ? "clair" : "sombre"}`}
      className="rounded-lg p-2 text-brand-text-muted transition-colors hover:bg-brand-dark hover:text-white"
    >
      {isLight ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}
