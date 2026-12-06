import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = "EUR", locale = typeof document === "undefined" ? "fr" : document.documentElement.lang): string {
  try {
    return new Intl.NumberFormat(getDateLocale(locale), {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

export function formatPrice(amount: number | string, currency: string, locale = typeof document === "undefined" ? "fr" : document.documentElement.lang): string {
  const value = typeof amount === "string" ? Number.parseFloat(amount) : amount;
  if (!Number.isFinite(value)) return `${currency} 0,00`;
  try {
    return new Intl.NumberFormat(getDateLocale(locale), { style: "currency", currency: currency || "EUR" }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function formatBillingCycle(cycle: string): string {
  const labels: Record<string, string> = {
    WEEKLY: "semaine",
    MONTHLY: "mois",
    QUARTERLY: "trimestre",
    YEARLY: "an",
  };
  return labels[cycle] ?? cycle.toLowerCase();
}

export function getDateLocale(locale: string | null | undefined) {
  return locale === "en" ? "en-US" : locale === "ar-TN" ? "ar-TN" : "fr-FR";
}

export function formatDate(date: Date | string | null | undefined, options?: Intl.DateTimeFormatOptions, locale = typeof document === "undefined" ? "fr" : document.documentElement.lang): string {
  if (!date) return "—";
  const d = date instanceof Date ? date : new Date(date);
  const opts: Intl.DateTimeFormatOptions = options || {
    day: "numeric",
    month: "long",
    year: "numeric",
  };
  return new Intl.DateTimeFormat(getDateLocale(locale), opts).format(d);
}

export function formatDateShort(date: Date | string | null | undefined): string {
  if (!date) return "—";
  try {
    return new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  } catch {
    return String(date);
  }
}

export function getFirstLetter(name: string): string {
  return name.charAt(0).toUpperCase() || "?";
}

export function formatRelativeDate(date: Date | string): string {
  const d = date instanceof Date ? date : new Date(date);
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return `Il y a ${Math.abs(diffDays)} jour(s)`;
  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Demain";
  if (diffDays <= 7) return `Dans ${diffDays} jours`;
  return formatDate(d, { day: "numeric", month: "short" });
}

export function generateId(prefix = "id"): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 100);
}
