import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/primitives";
import { markAdminNotificationRead, markAllAdminNotificationsRead } from "./actions";

export const metadata = { title: "Notifications | SubTrack Admin" };

export default async function AdminNotificationsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const staff = await prisma.user.findFirst({ where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN", "SUPPORT"] } }, select: { id: true } });
  if (!staff) redirect("/app/dashboard");
  const since = new Date(Date.now() - 7 * 86400000);
  const [notifications, failedPayments, openTickets, recentCancellations] = await Promise.all([
    prisma.notification.findMany({ where: { userId: staff.id }, orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.payment.findMany({ where: { status: "FAILED", createdAt: { gte: since } }, include: { subscription: { include: { user: { select: { name: true, email: true } }, plan: { include: { service: { select: { name: true } } } } } } }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.supportTicket.findMany({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } }, include: { user: { select: { name: true, email: true } } }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.subscription.findMany({ where: { status: "CANCELLED", updatedAt: { gte: since } }, include: { user: { select: { name: true, email: true } }, plan: { include: { service: { select: { name: true } } } } }, orderBy: { updatedAt: "desc" }, take: 20 }),
  ]);
  const savedItems = notifications.map((notification) => ({
    id: notification.id,
    date: notification.createdAt,
    title: notification.title,
    description: notification.message,
    href: notification.type === "PAYMENT" ? "/admin/payments" : notification.type === "SUPPORT" ? "/admin/tickets" : "/admin/dashboard",
    read: notification.read,
    tone: notification.read ? "text-brand-text-muted" : "text-brand-yellow",
  }));
  const alertItems = [
    ...failedPayments.map((item) => ({ id: `payment-${item.id}`, date: item.createdAt, title: "Échec de paiement", description: `${item.subscription.user.name ?? item.subscription.user.email} · ${item.subscription.plan.service.name} · ${Number(item.amount).toFixed(2)} ${item.currency}`, href: "/admin/payments", tone: "text-red-400" })),
    ...openTickets.map((item) => ({ id: `ticket-${item.id}`, date: item.createdAt, title: "Ticket en attente", description: `${item.subject} · ${item.user.name ?? item.user.email} · ${item.status}`, href: `/admin/tickets/${item.id}`, tone: "text-brand-yellow" })),
    ...recentCancellations.map((item) => ({ id: `subscription-${item.id}`, date: item.updatedAt, title: "Résiliation récente", description: `${item.user.name ?? item.user.email} · ${item.plan.service.name}`, href: "/admin/subscriptions", tone: "text-brand-text-muted" })),
  ];
  const items = [...savedItems, ...alertItems].sort((a, b) => b.date.getTime() - a.date.getTime());
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  return <main className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div><h1 className="text-2xl font-display font-bold text-white">Notifications administrateur</h1><p className="mt-1 text-sm text-brand-text-muted">Demandes clients, paiements, tickets et alertes récentes. {unreadCount} non lue{unreadCount === 1 ? "" : "s"}.</p></div>
      {unreadCount > 0 && <form action={markAllAdminNotificationsRead}><button className="rounded-lg bg-brand-yellow px-4 py-2 text-sm font-semibold text-black">Tout marquer comme lu</button></form>}
    </div>
    {items.length ? <div className="space-y-3">{items.map((item) => <Card key={item.id} className={"read" in item && !item.read ? "border-l-2 border-brand-yellow" : ""}>
      <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div><p className={`text-sm font-semibold ${item.tone}`}>{item.title}{"read" in item && !item.read && <span className="ml-2 rounded-full bg-brand-yellow/15 px-2 py-0.5 text-xs text-brand-yellow">Nouveau</span>}</p><p className="mt-1 text-sm text-white">{item.description}</p><time className="mt-2 block text-xs text-brand-text-muted">{item.date.toLocaleString("fr-FR")}</time></div>
        <div className="flex shrink-0 items-center gap-4"><Link href={item.href} className="text-sm text-brand-yellow">Ouvrir →</Link>{"read" in item && !item.read && <form action={markAdminNotificationRead}><input type="hidden" name="notificationId" value={item.id}/><button className="text-sm text-brand-text-muted hover:text-white">Marquer comme lu</button></form>}</div>
      </CardContent>
    </Card>)}</div> : <Card><CardContent className="p-8 text-center text-sm text-brand-text-muted">Aucune notification ni alerte récente.</CardContent></Card>}
  </main>;
}
