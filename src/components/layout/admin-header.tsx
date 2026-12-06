"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Bell, Menu } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LanguageSwitcher } from "@/components/shared/language-switcher";

interface AdminHeaderProps {
  user: { name: string | null; email: string; locale: string };
  unreadNotificationsCount: number;
}

export function AdminHeader({ user, unreadNotificationsCount }: AdminHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header data-app-header className="h-16 border-b border-brand-border bg-brand-black/80 backdrop-blur-sm sticky top-0 z-30">
      <div className="flex items-center justify-between h-full px-4 lg:px-8">
        <div className="flex items-center gap-3">
          <button className="lg:hidden text-brand-text-muted hover:text-white">
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm text-brand-text-muted hidden md:block">Espace Administration</span>
          <span className="text-xs bg-brand-yellow/20 text-brand-yellow px-2 py-0.5 rounded-full font-medium hidden md:inline-block">Admin</span>
        </div>

        <div className="flex items-center gap-3">
          <LanguageSwitcher initialLocale={user.locale} saveToAccount />
          <ThemeToggle />
          <Link href="/admin/notifications" className="relative p-2 rounded-lg hover:bg-brand-dark transition-colors">
            <Bell className="w-5 h-5 text-brand-text-muted" />
            {unreadNotificationsCount > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-yellow px-1 text-[10px] font-bold text-black">{unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}</span>}
          </Link>

          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-brand-dark transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-brand-yellow/20 flex items-center justify-center text-brand-yellow text-sm font-bold">
                {user.name?.[0]?.toUpperCase() || "A"}
              </div>
              <span className="hidden md:block text-sm font-medium text-white">{user.name || "Admin"}</span>
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-brand-border bg-brand-dark shadow-2xl z-50 py-1"
                >
                  <div className="px-4 py-3 border-b border-brand-border">
                    <p className="text-sm font-medium text-white">{user.name}</p>
                    <p className="text-xs text-brand-text-muted">{user.email}</p>
                    <span className="text-xs bg-brand-yellow/20 text-brand-yellow px-1.5 py-0.5 rounded mt-1 inline-block">Administrateur</span>
                  </div>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
