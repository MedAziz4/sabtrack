import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/shared/animations";
import { Card, CardContent, Badge, EmptyState } from "@/components/ui/primitives";
import { z } from "zod";
import { getDateLocale } from "@/lib/utils";

async function markAsRead(formData: FormData) {
  "use server";

  const parsed = z.string().cuid().safeParse(formData.get("notificationId"));
  if (!parsed.success) redirect("/app/notifications");

  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  try {
    await prisma.notification.updateMany({
      where: { id: parsed.data, userId: session.user.id },
      data: { read: true },
    });

  } catch {
    redirect("/app/notifications?status=error");
  }
  revalidatePath("/app/notifications");
  revalidatePath("/app/dashboard");
  redirect("/app/notifications");
}

async function markAllAsRead() {
  "use server";

  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  try {
    await prisma.notification.updateMany({
      where: { userId: session.user.id, read: false },
      data: { read: true },
    });

  } catch {
    redirect("/app/notifications?status=error");
  }
  revalidatePath("/app/notifications");
  revalidatePath("/app/dashboard");
  redirect("/app/notifications");
}

const NOTIFICATION_TYPE_LABELS: Record<string, { label: string; color: string }> = {
  RENEWAL: { label: "Renouvellement", color: "bg-brand-green/20 text-brand-green-light border border-brand-green/30" },
  PAYMENT: { label: "Paiement", color: "bg-blue-500/20 text-blue-400 border border-blue-500/30" },
  SUPPORT: { label: "Support", color: "bg-brand-yellow/20 text-yellow-400 border border-brand-yellow/30" },
  SYSTEM: { label: "Systeme", color: "bg-brand-border text-brand-text-muted" },
  WARNING: { label: "Avertissement", color: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30" },
};

function getNotificationBadge(type: string) {
  const fallback = { label: type, color: "bg-brand-border text-brand-text-muted" };
  return NOTIFICATION_TYPE_LABELS[type] || fallback;
}

export default async function NotificationsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userPreferences = await prisma.user.findUnique({ where: { id: session.user.id }, select: { locale: true } });
  const locale = userPreferences?.locale ?? "fr";

  let notifications: Awaited<ReturnType<typeof prisma.notification.findMany>> = [];
  let error: string | null = null;
  let unreadCount = 0;

  try {
    const results = await prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    notifications = results;
    unreadCount = results.filter((n) => !n.read).length;
  } catch {
    error = "Impossible de charger les notifications.";
  }

  const formatDate = (date: Date) =>
    date.toLocaleDateString(getDateLocale(locale), {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <PageTransition>
      <StaggerContainer>
        <StaggerItem>
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold font-display text-white">
                Notifications
              </h1>
              <p className="text-sm text-brand-text-muted mt-1">
                {unreadCount > 0
                  ? `${unreadCount} notification${unreadCount > 1 ? "s" : ""} non lue${unreadCount > 1 ? "s" : ""}`
                  : "Toutes vos notifications"}
              </p>
            </div>

            {notifications.length > 0 && unreadCount > 0 && (
              <form action={markAllAsRead}>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 h-10 px-4 py-2 bg-brand-green hover:bg-brand-green-light text-white shadow-lg shadow-brand-green/20 active:scale-[0.97]"
                >
                  Tout marquer comme lu
                </button>
              </form>
            )}
          </div>
        </StaggerItem>

        {error && (
          <StaggerItem>
            <Card>
              <CardContent className="p-6">
                <p className="text-red-400 text-sm">{error}</p>
              </CardContent>
            </Card>
          </StaggerItem>
        )}

        {!error && notifications.length === 0 && (
          <StaggerItem>
            <EmptyState
              title="Aucune notification"
              description="Vous n'avez pas encore de notifications. Elles apparaitront ici lors de renouvellements, paiements ou mises a jour importantes."
            />
          </StaggerItem>
        )}

        {!error && notifications.length > 0 && (
          <div className="space-y-3">
            {notifications.map((notification) => {
              const badge = getNotificationBadge(notification.type);
              const isUnread = !notification.read;

              return (
                <StaggerItem key={notification.id}>
                  <Card className={isUnread ? "border-l-2 border-brand-green" : ""}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="text-sm font-semibold text-white">
                              {notification.title}
                            </h3>
                            <Badge variant="default" className="text-[10px]">
                              {badge.label}
                            </Badge>
                            {isUnread && (
                              <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium bg-brand-green/20 text-brand-green-light border border-brand-green/30">
                                Non lu
                              </span>
                            )}
                          </div>

                          <p className="text-sm text-brand-text-muted mb-2">
                            {notification.message}
                          </p>

                          <span className="text-xs text-brand-text-muted">
                            {formatDate(notification.createdAt)}
                          </span>
                        </div>

                        {isUnread && (
                          <form action={markAsRead}>
                            <input type="hidden" name="notificationId" value={notification.id} />
                            <button
                              type="submit"
                              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 h-8 px-3 text-xs bg-brand-green hover:bg-brand-green-light text-white active:scale-[0.97]"
                            >
                              Marquer comme lu
                            </button>
                          </form>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </StaggerItem>
              );
            })}
          </div>
        )}
      </StaggerContainer>
    </PageTransition>
  );
}
