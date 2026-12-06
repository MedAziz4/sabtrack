import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ClientDashboard } from "@/components/app/client-dashboard";
import prisma from "@/lib/db";

export default async function ClientDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { locale: true } });
  return <ClientDashboard userId={session.user.id} locale={user?.locale ?? "fr"} />;
}
