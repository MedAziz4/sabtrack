"use server";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { consumeRateLimit } from "@/lib/rate-limit";

export async function requestPasswordReset(_previousState: { message: string } | null, formData: FormData) {
  if (!(await consumeRateLimit("auth-password-reset", 3, 900))) return { message: "Trop de demandes. Réessayez dans quelques minutes." };
  const parsed = z.string().email().max(254).safeParse(formData.get("email"));
  if (!parsed.success) return { message: "Saisissez une adresse e-mail valide." };
  const email = parsed.data.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true } });
  if (user) {
    const token = randomBytes(32).toString("hex");
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
    await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 60 * 60 * 1000) } });
    const url = new URL("/reset-password", process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000");
    url.searchParams.set("token", token);
    await sendEmail({ to: user.email, subject: "Réinitialisez votre mot de passe SubTrack", html: `<p><a href="${url.toString()}">Choisir un nouveau mot de passe</a></p><p>Ce lien expire dans une heure.</p>` });
  }
  return { message: "Si cette adresse est associée à un compte, un lien de réinitialisation vient d’être envoyé." };
}
