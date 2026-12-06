"use client";

import * as React from "react";
import { createContext, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/cn";
import { X } from "lucide-react";

type ToastType = "success" | "error" | "warning" | "info";

interface Toast {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
}

interface ToastContextType {
  toast: (t: Omit<Toast, "id">) => void;
}

const ToastContext = createContext<ToastContextType>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const toast = React.useCallback((t: Omit<Toast, "id">) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { ...t, id }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 5000);
  }, []);

  const remove = (id: string) => setToasts((prev) => prev.filter((x) => x.id !== id));

  const colors: Record<ToastType, string> = {
    success: "border-brand-green bg-brand-green/10",
    error: "border-red-500 bg-red-500/10",
    warning: "border-brand-yellow bg-brand-yellow/10",
    info: "border-blue-500 bg-blue-500/10",
  };

  const icons: Record<ToastType, string> = {
    success: "✓",
    error: "✕",
    warning: "⚠",
    info: "ℹ",
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              className={cn(
                "glass rounded-lg border p-4 min-w-[320px] max-w-md shadow-2xl",
                colors[t.type]
              )}
            >
              <div className="flex items-start gap-3">
                <span className="text-lg font-bold shrink-0">{icons[t.type]}</span>
                <div className="flex-1">
                  <p className="font-medium text-white text-sm">{t.title}</p>
                  {t.description && <p className="text-xs text-brand-text-muted mt-0.5">{t.description}</p>}
                </div>
                <button onClick={() => remove(t.id)} className="text-brand-text-muted hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
