"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import {
  BarChart3,
  Users,
  Boxes,
  Repeat,
  CreditCard,
  Ticket,
  Tag,
  Activity,
  UserCog,
  FileSearch,
  Settings as SettingsIcon,
  Bell as BellIcon,
  LogOut,
  Shield,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { Separator } from "@/components/ui/primitives";

const adminNav = [
  { href: "/admin/dashboard", label: "Vue d'ensemble", icon: BarChart3 },
  { href: "/admin/clients", label: "Clients", icon: Users },
  { href: "/admin/catalog/services", label: "Catalogue", icon: Boxes },
  { href: "/admin/subscriptions", label: "Abonnements", icon: Repeat },
  { href: "/admin/payments", label: "Paiements", icon: CreditCard },
  { href: "/admin/tickets", label: "Tickets", icon: Ticket },
  { href: "/admin/promotions", label: "Promotions", icon: Tag },
  { href: "/admin/analytics", label: "Analytiques", icon: Activity },
  { href: "/admin/users", label: "Utilisateurs Admin", icon: UserCog },
  { href: "/admin/audit", label: "Audit", icon: FileSearch },
  { href: "/admin/settings", label: "Paramètres", icon: SettingsIcon },
  { href: "/admin/notifications", label: "Notifications", icon: BellIcon },
];

interface AdminSidebarProps {
  user: { name: string | null; email: string; role: string };
}

export function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isSuperAdmin = user.role === "SUPER_ADMIN";

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}
      <aside
        data-navigation="admin"
        className={cn(
          "sticky top-0 z-40 hidden h-screen shrink-0 border-r border-brand-border bg-brand-black/95 backdrop-blur-sm transition-[width] duration-300 lg:block",
          collapsed ? "w-[70px]" : "w-[260px]",
        )}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-brand-border">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg gradient-yellow flex items-center justify-center">
              <Shield className="w-5 h-5 text-black" />
            </div>
            {!collapsed && (
              <div>
                <span className="font-display font-bold text-lg text-white">SubTrack</span>
                <span className="ml-2 text-xs bg-brand-yellow text-black px-1.5 py-0.5 rounded font-bold">ADMIN</span>
              </div>
            )}
          </Link>
          <button onClick={() => setCollapsed(!collapsed)} className="hidden lg:block text-brand-text-muted hover:text-white">
            {collapsed ? <PanelLeft className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100%-4rem)]">
          {adminNav.filter((item) => user.role !== "SUPPORT" || item.href === "/admin/tickets" || item.href === "/admin/notifications").map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm transition-all duration-200",
                active
                  ? "border-brand-yellow/20 bg-brand-yellow/15 font-semibold text-brand-yellow shadow-[inset_3px_0_0_0_var(--color-yellow),0_6px_18px_rgba(250,204,21,0.07)]"
                  : "text-brand-text-muted hover:translate-x-0.5 hover:bg-brand-dark hover:text-white"
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          ); })}
          {isSuperAdmin && (
            <Link href="/admin/settings" className="text-brand-yellow/60 text-xs px-3 py-1">
              ⚡ Super Admin
            </Link>
          )}
          <Separator />
          <button type="button" onClick={() => void signOut({ redirectTo: "/login" })} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm w-full text-red-400 hover:bg-red-500/10">
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Déconnexion</span>}
          </button>
        </nav>
      </aside>
    </>
  );
}
