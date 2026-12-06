"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import {
  House,
  Repeat2,
  CalendarDays,
  FileText,
  MessageSquare,
  User,
  Settings,
  Bell,
  LogOut,
  Shield,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { Separator } from "@/components/ui/primitives";

interface AppSidebarProps {
  user: { id: string; name: string | null; email: string; image?: string | null; locale: string };
  activeCount: number;
  unreadNotificationsCount: number;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const navItems = [
  { href: "/app/dashboard", label: "Accueil", icon: House },
  { href: "/app/subscriptions", label: "Mes abonnements", icon: Repeat2, badge: "activeCount" },
  { href: "/app/calendar", label: "Calendrier", icon: CalendarDays },
  { href: "/app/invoices", label: "Factures", icon: FileText },
  { href: "/app/support", label: "Support", icon: MessageSquare },
  { href: "/app/notifications", label: "Notifications", icon: Bell },
  { href: "/app/profile", label: "Profil", icon: User },
  { href: "/app/settings", label: "Paramètres", icon: Settings },
];

const drawerTransition = {
  type: "spring" as const,
  stiffness: 380,
  damping: 36,
  mass: 0.8,
};

export function AppSidebar({ user, activeCount, unreadNotificationsCount, mobileOpen, onMobileClose }: AppSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const reduceMotion = useReducedMotion();
  const wasMobileOpen = useRef(false);

  useEffect(() => {
    onMobileClose();
  }, [pathname, onMobileClose]);

  useEffect(() => {
    if (mobileOpen) {
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>("#client-navigation-drawer-mobile a")?.focus();
      });
    } else if (wasMobileOpen.current) {
      document.getElementById("client-menu-trigger")?.focus();
    }
    wasMobileOpen.current = mobileOpen;
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [mobileOpen]);

  function renderNavigation(isMobile = false) {
    return (
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item, index) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const row = (
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={isMobile ? onMobileClose : undefined}
              className={cn(
                "group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-[background,color,transform] duration-200",
                active
                  ? "border border-brand-green/25 bg-brand-green/20 font-semibold text-brand-green-light shadow-[inset_3px_0_0_0_var(--color-green),0_6px_18px_rgba(34,197,94,0.08)]"
                  : "text-brand-text-muted hover:translate-x-0.5 hover:bg-brand-dark hover:text-white",
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {(!collapsed || isMobile) && <span className="font-medium">{item.label}</span>}
              {(!collapsed || isMobile) && item.badge === "activeCount" && activeCount > 0 && (
                <span className="ml-auto rounded-full border border-brand-green/30 bg-brand-green/20 px-2.5 py-0.5 text-xs font-semibold text-brand-green-light">{activeCount}</span>
              )}
              {(!collapsed || isMobile) && item.href === "/app/notifications" && unreadNotificationsCount > 0 && <span className="ml-auto rounded-full bg-brand-yellow/20 px-2 py-0.5 text-xs text-brand-yellow">{unreadNotificationsCount > 99 ? "99+" : unreadNotificationsCount}</span>}
            </Link>
          );

          return isMobile ? (
            <motion.div
              key={item.href}
              initial={reduceMotion ? false : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, x: -8 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, delay: reduceMotion ? 0 : index * 0.035 }}
            >
              {row}
            </motion.div>
          ) : <div key={item.href}>{row}</div>;
        })}

        <Separator className="my-4" />

        {(!collapsed || isMobile) && <div className="truncate px-3 pb-3 text-xs text-brand-text-muted">Connecté : {user.name || user.email}</div>}

        <button
          type="button"
          onClick={() => void signOut({ redirectTo: "/login" })}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-400 transition-colors hover:bg-red-500/10"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {(!collapsed || isMobile) && <span>Déconnexion</span>}
        </button>
      </nav>
    );
  }

  function logoRow(isMobile = false) {
    return (
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-brand-border px-4">
        <Link href="/app/dashboard" onClick={isMobile ? onMobileClose : undefined} className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl gradient-green shadow-md shadow-brand-green/20">
            <Shield className="h-5 w-5 text-white" />
          </div>
          {!collapsed && <span className="truncate font-display text-lg font-bold text-white">SubTrack</span>}
        </Link>
        {isMobile ? (
          <button type="button" onClick={onMobileClose} aria-label="Fermer le menu" className="rounded-lg p-2 text-brand-text-muted transition hover:bg-brand-dark hover:text-white">
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button type="button" onClick={() => setCollapsed((value) => !value)} className="hidden rounded-lg p-2 text-brand-text-muted transition hover:bg-brand-dark hover:text-white lg:block" aria-label={collapsed ? "Développer le menu" : "Réduire le menu"}>
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        )}
      </div>
    );
  }

  function trapDrawerFocus(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key !== "Tab") return;
    const focusable = event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <>
      <aside
        id="client-navigation-drawer"
        data-navigation="app"
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-brand-border bg-brand-black/95 backdrop-blur-sm transition-[width] duration-300 lg:flex",
          collapsed ? "w-[76px]" : "w-[260px]",
        )}
      >
        {logoRow()}
        {renderNavigation()}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              key="client-drawer-backdrop"
              type="button"
              aria-label="Fermer le menu"
              onClick={onMobileClose}
              className="fixed inset-0 z-[60] cursor-default bg-black/65 backdrop-blur-[2px] lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.22 }}
            />
            <motion.aside
              key="client-navigation-drawer"
              id="client-navigation-drawer-mobile"
              data-navigation="app"
              aria-label="Navigation client"
              aria-modal="true"
              role="dialog"
              onKeyDown={trapDrawerFocus}
              className={cn("fixed inset-y-0 z-[70] flex w-[min(86vw,320px)] flex-col border-brand-border bg-brand-black shadow-2xl shadow-black/50 lg:hidden", user.locale === "ar-TN" ? "right-0 border-l" : "left-0 border-r")}
              initial={reduceMotion ? false : { x: user.locale === "ar-TN" ? "100%" : "-100%", opacity: 0.9 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduceMotion ? undefined : { x: user.locale === "ar-TN" ? "100%" : "-100%", opacity: 0.9 }}
              transition={reduceMotion ? { duration: 0 } : drawerTransition}
              drag={reduceMotion ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={{ left: 0.08, right: 0 }}
              onDragEnd={(_, info) => { const dismiss = user.locale === "ar-TN" ? info.offset.x > 70 || info.velocity.x > 500 : info.offset.x < -70 || info.velocity.x < -500; if (dismiss) onMobileClose(); }}
            >
              {logoRow(true)}
              {renderNavigation(true)}
              <div className="h-1 w-12 self-center rounded-full bg-brand-border mb-2" aria-hidden="true" />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
