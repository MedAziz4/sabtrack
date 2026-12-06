"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

async function requireStaffId() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const staff = await prisma.user.findFirst({ where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN", "SUPPORT"] } }, select: { id: true } });
  if (!staff) redirect("/app/dashboard");
  return staff.id;
}

export async function markAdminNotificationRead(formData: FormData) {
  const userId = await requireStaffId();
  const parsed = z.string().cuid().safeParse(formData.get("notificationId"));
  if (!parsed.success) redirect("/admin/notifications");
  await prisma.notification.updateMany({ where: { id: parsed.data, userId }, data: { read: true } });
  revalidatePath("/admin/notifications");
  revalidatePath("/admin", "layout");
  redirect("/admin/notifications");
}

export async function markAllAdminNotificationsRead() {
  const userId = await requireStaffId();
  await prisma.notification.updateMany({ where: { userId, read: false }, data: { read: true } });
  revalidatePath("/admin/notifications");
  revalidatePath("/admin", "layout");
  redirect("/admin/notifications");
}
