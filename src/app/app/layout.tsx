import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import prisma from "@/lib/db";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, image: true, role: true, status: true, locale: true },
  });

  if (!dbUser || dbUser.status !== "ACTIVE") redirect("/login");
  if (dbUser.role !== "CLIENT") redirect("/admin/dashboard");

  const [stats, unreadNotificationsCount] = await Promise.all([
    prisma.subscription.aggregate({ where: { userId: dbUser.id, status: "ACTIVE" }, _count: { id: true } }),
    prisma.notification.count({ where: { userId: dbUser.id, read: false } }),
  ]);

  return <AppShell user={dbUser} activeCount={stats._count.id} unreadNotificationsCount={unreadNotificationsCount}>{children}</AppShell>;
}
