"use client";

import { useEffect, useState } from "react";
import { Languages } from "lucide-react";
import { normalizeLocale, type AppLocale } from "@/lib/i18n";

const options: { value: AppLocale; label: string }[] = [
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
  { value: "ar-TN", label: "العربية التونسية" },
];

export function LanguageSwitcher({ initialLocale, saveToAccount = false }: { initialLocale?: string; saveToAccount?: boolean }) {
  const [locale, setLocale] = useState<AppLocale>(normalizeLocale(initialLocale));

  useEffect(() => {
    if (!saveToAccount) {
      const stored = window.localStorage.getItem("subtrack-locale");
      if (stored) setLocale(normalizeLocale(stored));
    }
  }, [saveToAccount]);

  async function changeLocale(value: string) {
    const nextLocale = normalizeLocale(value);
    setLocale(nextLocale);
    window.localStorage.setItem("subtrack-locale", nextLocale);
    const accountRoot = document.querySelector<HTMLElement>("[data-user-locale]");
    if (saveToAccount && accountRoot) accountRoot.dataset.userLocale = nextLocale;
    window.dispatchEvent(new CustomEvent("subtrack:locale-change", { detail: nextLocale }));

    if (saveToAccount) {
      try {
        const response = await fetch("/api/user/locale", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale: nextLocale }),
        });
        if (!response.ok) throw new Error("Could not save language preference");
      } catch {
        const fallback = normalizeLocale(initialLocale);
        setLocale(fallback);
        if (accountRoot) accountRoot.dataset.userLocale = fallback;
        window.dispatchEvent(new CustomEvent("subtrack:locale-change", { detail: fallback }));
      }
    }
  }

  return (
    <label className="inline-flex items-center gap-2 rounded-lg border border-brand-border bg-brand-dark/40 px-2.5 py-1.5 text-brand-text-muted" aria-label="Choisir la langue">
      <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
      <select value={locale} onChange={(event) => void changeLocale(event.target.value)} className="max-w-[132px] cursor-pointer bg-transparent text-xs font-medium text-current outline-none" aria-label="Choisir la langue">
        {options.map((option) => <option key={option.value} value={option.value} className="bg-brand-dark text-white">{option.label}</option>)}
      </select>
    </label>
  );
}
