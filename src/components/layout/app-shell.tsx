"use client";

import { useCallback, useEffect, useState } from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppHeader } from "@/components/layout/app-header";

interface AppShellProps {
  user: { id: string; name: string | null; email: string; image: string | null; locale: string };
  activeCount: number;
  unreadNotificationsCount: number;
  children: React.ReactNode;
}

export function AppShell({ user, activeCount, unreadNotificationsCount, children }: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") closeMobileNav();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [closeMobileNav]);

  return (
    <div data-user-locale={user.locale} lang={user.locale} dir={user.locale === "ar-TN" ? "rtl" : "ltr"} className="flex min-h-screen bg-brand-black">
      <AppSidebar user={user} activeCount={activeCount} unreadNotificationsCount={unreadNotificationsCount} mobileOpen={mobileNavOpen} onMobileClose={closeMobileNav} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader user={user} unreadNotificationsCount={unreadNotificationsCount} mobileMenuOpen={mobileNavOpen} onMenuClick={() => setMobileNavOpen((open) => !open)} />
        <main className="flex-1 overflow-auto p-4 md:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
