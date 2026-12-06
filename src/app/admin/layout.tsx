import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { AdminHeader } from "@/components/layout/admin-header";
import prisma from "@/lib/db";
import { headers } from "next/headers";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, image: true, role: true, status: true, locale: true },
  });

  if (!dbUser || dbUser.status !== "ACTIVE") redirect("/login");
  const pathname = (await headers()).get("x-subtrack-pathname") ?? "/admin/dashboard";
  if (!["ADMIN", "SUPER_ADMIN", "SUPPORT"].includes(dbUser.role)) redirect("/app/dashboard");
  if (dbUser.role === "SUPPORT" && !pathname.startsWith("/admin/tickets") && pathname !== "/admin/notifications") redirect("/admin/tickets");

  return (
    <div data-user-locale={dbUser.locale} lang={dbUser.locale} dir={dbUser.locale === "ar-TN" ? "rtl" : "ltr"} className="flex min-h-screen bg-brand-black">
      <AdminSidebar user={dbUser} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <AdminHeader user={dbUser} unreadNotificationsCount={await prisma.notification.count({ where: { userId: dbUser.id, read: false } })} />
        <main className="min-w-0 flex-1 overflow-x-hidden p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
