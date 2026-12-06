"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { z } from "zod";

const inputSchema = z.object({ planId: z.string().min(1).max(64), promoCode: z.string().trim().toUpperCase().max(50).optional() });

function renewalDate(cycle: string, from: Date) {
  const date = new Date(from);
  if (cycle === "WEEKLY") date.setDate(date.getDate() + 7);
  else if (cycle === "QUARTERLY") date.setMonth(date.getMonth() + 3);
  else if (cycle === "YEARLY") date.setFullYear(date.getFullYear() + 1);
  else date.setMonth(date.getMonth() + 1);
  return date;
}

export async function contactAdminOnWhatsApp(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "CLIENT") redirect("/login");
  const rawPromo = formData.get("promoCode");
  const parsed = inputSchema.safeParse({ planId: formData.get("planId"), promoCode: typeof rawPromo === "string" && rawPromo.trim() ? rawPromo : undefined });
  if (!parsed.success) redirect("/catalogue?error=invalid-plan");

  const [plan, user] = await Promise.all([
    prisma.plan.findFirst({ where: { id: parsed.data.planId, active: true, service: { active: true } }, include: { service: true } }),
    prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, name: true, email: true } }),
  ]);
  if (!plan || !user) redirect("/catalogue?error=plan-unavailable");
  const existing = await prisma.subscription.findFirst({ where: { userId: user.id, planId: plan.id, status: { in: ["PENDING", "ACTIVE", "PAUSED"] }, deletedAt: null }, select: { id: true, status: true } });
  if (existing) redirect(`/app/subscriptions/${existing.id}?notice=${existing.status === "PENDING" ? "request-pending" : "already-subscribed"}`);

  const now = new Date();
  let promoCode: string | null = null;
  let discount = 0;
  let amount = Number(Number(plan.price).toFixed(2));
  try {
    const created = await prisma.$transaction(async (tx) => {
      if (parsed.data.promoCode) {
        const promo = await tx.promoCode.findFirst({ where: { code: parsed.data.promoCode, active: true, validFrom: { lte: now }, validUntil: { gte: now } } });
        if (!promo) throw new Error("promo-invalid");
        if (promo.maxUsage !== null && promo.usageCount >= promo.maxUsage) throw new Error("promo-invalid");
        if (promo.discountType === "FIXED_AMOUNT" && promo.currency !== plan.currency) throw new Error("promo-currency");
        const reserved = await tx.promoCode.updateMany({ where: { id: promo.id, active: true, validUntil: { gte: now }, ...(promo.maxUsage !== null ? { usageCount: { lt: promo.maxUsage } } : {}) }, data: { usageCount: { increment: 1 } } });
        if (!reserved.count) throw new Error("promo-invalid");
        promoCode = promo.code;
        const rawDiscount = promo.discountType === "PERCENTAGE" ? Number(plan.price) * Number(promo.discountValue) / 100 : Number(promo.discountValue);
        discount = Math.min(Number(plan.price), Number(rawDiscount.toFixed(2)));
        amount = Math.max(0, Number((Number(plan.price) - discount).toFixed(2)));
      }

      const subscription = await tx.subscription.create({ data: { userId: user.id, planId: plan.id, price: amount, currency: plan.currency, cycle: plan.cycle, status: "PENDING", startDate: now, nextRenewalDate: renewalDate(plan.cycle, now) } });
      const payment = await tx.payment.create({ data: { subscriptionId: subscription.id, amount, currency: plan.currency, status: "PENDING", method: "whatsapp", promoCode, discountAmount: discount } });
      const admins = await tx.user.findMany({ where: { role: { in: ["ADMIN", "SUPER_ADMIN"] }, status: "ACTIVE" }, select: { id: true } });
      if (admins.length) await tx.notification.createMany({ data: admins.map((admin) => ({ userId: admin.id, title: "Nouvelle demande WhatsApp", message: `${user.name || user.email} demande ${plan.service.name} — ${plan.name} pour ${amount.toFixed(2)} ${plan.currency}${promoCode ? ` avec le code ${promoCode}` : ""}.`, type: "PAYMENT" })) });
      await tx.auditLog.create({ data: { userId: user.id, action: "WHATSAPP_SUBSCRIPTION_REQUESTED", entity: "Payment", entityId: payment.id, details: JSON.stringify({ planId: plan.id, amount, currency: plan.currency, promoCode, discount }) } });
      return { subscriptionId: subscription.id, paymentId: payment.id };
    });

    const formatted = (value: number) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: plan.currency }).format(value);
    const message = [
      "Bonjour, je souhaite souscrire à un abonnement SubTrack.",
      `Référence de demande : ${created.paymentId}`,
      `Service : ${plan.service.name}`,
      `Forfait : ${plan.name} (${plan.cycle.toLowerCase()})`,
      `Prix initial : ${formatted(Number(plan.price))}`,
      promoCode ? `Code promo : ${promoCode} (remise : ${formatted(discount)})` : null,
      `Montant à régler : ${formatted(amount)}`,
      `Nom : ${user.name ?? "Client SubTrack"}`,
      `E-mail du compte : ${user.email}`,
      "Ma demande est enregistrée en attente. L’abonnement sera activé après confirmation du paiement.",
    ].filter(Boolean).join("\n");
    const phone = (process.env.WHATSAPP_NUMBER ?? "21625659965").replace(/\D/g, "");
    const whatsappUrl = new URL(`https://wa.me/${phone}`);
    whatsappUrl.searchParams.set("text", message);
    redirect(whatsappUrl.toString());
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    const reason = error instanceof Error && error.message === "promo-currency" ? "promo-currency" : "promo";
    redirect(`/app/subscriptions/new?plan=${plan.id}&error=${reason}`);
  }
}
