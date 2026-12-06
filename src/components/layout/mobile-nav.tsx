"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import {
  LayoutDashboard,
  CreditCard,
  Calendar,
  FileText,
  MessageSquare,
  User,
  Settings,
  Bell,
} from "lucide-react";

const navItems = [
  { href: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/subscriptions", label: "Abonnements", icon: CreditCard },
  { href: "/app/calendar", label: "Calendrier", icon: Calendar },
  { href: "/app/invoices", label: "Factures", icon: FileText },
  { href: "/app/support", label: "Support", icon: MessageSquare },
  { href: "/app/notifications", label: "Notifications", icon: Bell },
  { href: "/app/profile", label: "Profil", icon: User },
  { href: "/app/settings", label: "Paramètres", icon: Settings },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav data-navigation="mobile" className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-brand-black/95 backdrop-blur-sm border-t border-brand-border">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.slice(0, 5).map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-w-[4.25rem] flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 transition-all duration-200",
                isActive ? "bg-brand-green/15 text-brand-green-light shadow-sm shadow-brand-green/10" : "text-brand-text-muted hover:bg-brand-dark hover:text-white"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
