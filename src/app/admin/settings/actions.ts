"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";

export async function changeAdminPassword(formData: FormData) {
  const parsed = z.object({
    currentPassword: z.string().min(1).max(128),
    newPassword: z.string().min(12).max(128),
    confirmPassword: z.string().min(12).max(128),
  }).safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success || parsed.data.newPassword !== parsed.data.confirmPassword) {
    redirect("/admin/settings?password=invalid#security");
  }

  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const admin = await prisma.user.findFirst({
    where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN"] } },
    select: { id: true, password: true },
  });
  if (!admin?.password || !(await bcrypt.compare(parsed.data.currentPassword, admin.password))) {
    redirect("/admin/settings?password=incorrect#security");
  }

  await prisma.user.update({
    where: { id: admin.id },
    data: { password: await bcrypt.hash(parsed.data.newPassword, 12), authVersion: { increment: 1 } },
  });
  await prisma.session.deleteMany({ where: { userId: admin.id } });
  redirect("/login?password=reset");
}
