"use server";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";

export async function resetPassword(formData: FormData) {
  const parsed = z.object({ token: z.string().min(32).max(256), password: z.string().min(8).max(128) }).safeParse({ token: formData.get("token"), password: formData.get("password") });
  if (!parsed.success) redirect("/reset-password?error=invalid");
  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const record = await prisma.passwordResetToken.findFirst({ where: { tokenHash, expiresAt: { gt: new Date() } }, select: { id: true, userId: true } });
  if (!record) redirect("/forgot-password?error=expired");
  const password = await bcrypt.hash(parsed.data.password, 12);
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { password, authVersion: { increment: 1 } } }),
    prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } }),
    prisma.session.deleteMany({ where: { userId: record.userId } }),
  ]);
  redirect("/login?password=reset");
}
