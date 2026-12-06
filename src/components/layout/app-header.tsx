"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LanguageSwitcher } from "@/components/shared/language-switcher";

interface AppHeaderProps {
  user: {
    name: string | null;
    email: string;
    image?: string | null;
    locale: string;
  };
  unreadNotificationsCount: number;
  mobileMenuOpen: boolean;
  onMenuClick: () => void;
}

export function AppHeader({ user, unreadNotificationsCount, mobileMenuOpen, onMenuClick }: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header data-app-header className="h-16 border-b border-brand-border bg-brand-black/80 backdrop-blur-sm sticky top-0 z-30">
      <div className="flex items-center justify-between h-full px-4 lg:px-8">
        <div className="flex items-center gap-4">
          <button id="client-menu-trigger" type="button" className="rounded-lg p-2 text-brand-text-muted transition-colors hover:bg-brand-dark hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green lg:hidden" onClick={onMenuClick} aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={mobileMenuOpen} aria-controls={mobileMenuOpen ? "client-navigation-drawer-mobile" : "client-navigation-drawer"}>
            <motion.span key={mobileMenuOpen ? "close" : "open"} initial={{ opacity: 0, rotate: -45, scale: 0.75 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} transition={{ duration: 0.18 }} className="block">
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </motion.span>
          </button>
          <div className="hidden md:flex items-center gap-2 text-sm text-brand-text-muted">
            <span>Espace Client</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <LanguageSwitcher initialLocale={user.locale} saveToAccount />
          <ThemeToggle />
          {/* Notifications */}
          <Link href="/app/notifications" className="relative p-2 rounded-lg hover:bg-brand-dark transition-colors">
            <Bell className="w-5 h-5 text-brand-text-muted" />
            {unreadNotificationsCount > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-yellow px-1 text-[10px] font-bold text-black">{unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}</span>}
          </Link>

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-brand-dark transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-brand-green/20 flex items-center justify-center text-brand-green text-sm font-bold">
                {user.name?.[0]?.toUpperCase() || "U"}
              </div>
              <span className="hidden md:block text-sm font-medium text-white">{user.name || "User"}</span>
              <ChevronDown className="hidden md:block w-4 h-4 text-brand-text-muted" />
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
                  </div>
                  <Link href="/app/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-white hover:bg-brand-border/50">
                    <User className="w-4 h-4" /> Profil
                  </Link>
                  <Link href="/app/settings" className="flex items-center gap-2 px-4 py-2 text-sm text-white hover:bg-brand-border/50">
                    <Settings className="w-4 h-4" /> Paramètres
                  </Link>
                  <button type="button" onClick={() => void signOut({ redirectTo: "/login" })} className="flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 w-full">
                    <LogOut className="w-4 h-4" /> Déconnexion
                  </button>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
