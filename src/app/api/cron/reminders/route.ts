import { prisma } from "@/lib/db";
import { sendEmail, escapeHtml } from "@/lib/email";
import { NextRequest, NextResponse } from "next/server";

const windows = [
  { days: 7, type: "7_DAYS" },
  { days: 3, type: "3_DAYS" },
  { days: 1, type: "1_DAY" },
] as const;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ message: "Accès refusé." }, { status: 401 });
  }
  const now = new Date();
  await prisma.$transaction([
    prisma.rateLimitBucket.deleteMany({ where: { windowStartedAt: { lt: new Date(now.getTime() - 30 * 86400000) } } }),
    prisma.passwordResetToken.deleteMany({ where: { expiresAt: { lt: now } } }),
    prisma.verificationToken.deleteMany({ where: { expires: { lt: now } } }),
  ]);
  const subscriptions = await prisma.subscription.findMany({
    where: { status: "ACTIVE", deletedAt: null, nextRenewalDate: { gt: now, lte: new Date(now.getTime() + 7 * 86400000) } },
    include: { user: { select: { id: true, email: true, name: true } }, plan: { include: { service: { select: { name: true } } } } },
  });
  let remindersCreated = 0;
  for (const subscription of subscriptions) {
    const remainingDays = (subscription.nextRenewalDate.getTime() - now.getTime()) / 86400000;
    for (const window of windows) {
      if (remainingDays > window.days || remainingDays <= window.days - 1) continue;
      try {
        await prisma.$transaction(async (tx) => {
          await tx.reminder.create({ data: { subscriptionId: subscription.id, renewalDate: subscription.nextRenewalDate, type: window.type } });
          await tx.notification.create({ data: { userId: subscription.user.id, title: `Renouvellement dans ${window.days} jour${window.days > 1 ? "s" : ""}`, message: `${subscription.plan.service.name} — ${subscription.plan.name} sera renouvelé le ${subscription.nextRenewalDate.toLocaleDateString("fr-FR")}.`, type: "RENEWAL" } });
        });
      } catch (error) {
        if (error && typeof error === "object" && "code" in error && error.code === "P2002") continue;
        throw error;
      }
      remindersCreated++;
      try {
        await sendEmail({ to: subscription.user.email, subject: `Rappel SubTrack : ${subscription.plan.service.name} dans ${window.days} jour${window.days > 1 ? "s" : ""}`, html: `<p>Bonjour ${escapeHtml(subscription.user.name ?? "")},</p><p>Votre abonnement ${escapeHtml(subscription.plan.service.name)} (${escapeHtml(subscription.plan.name)}) arrive à échéance le ${subscription.nextRenewalDate.toLocaleDateString("fr-FR")}.</p>` });
      } catch (error) {
        console.error("Could not deliver renewal email", error);
      }
    }
  }
  return NextResponse.json({ remindersCreated });
}
