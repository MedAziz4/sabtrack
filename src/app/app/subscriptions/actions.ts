"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { type SubscriptionStatus } from "@/types";

export async function pauseSubscription(subscriptionId: string) {
  "use server";
  const session = await auth();
  if (!session?.user) redirect("/login");

  const sub = await prisma.subscription.findFirst({
    where: { id: subscriptionId, userId: session.user.id, deletedAt: null },
  });

  if (!sub || !["ACTIVE", "PAUSED"].includes(sub.status)) {
    redirect("/app/subscriptions");
  }

  if (sub.status === "PAUSED") {
    await prisma.subscription.update({
      where: { id: subscriptionId },
      data: {
        status: "ACTIVE",
        pausedAt: null,
      },
    });
  } else {
    await prisma.subscription.update({
      where: { id: subscriptionId },
      data: {
        status: "PAUSED",
        pausedAt: new Date(),
      },
    });
  }

  revalidatePath("/app/subscriptions");
  revalidatePath("/app/dashboard");
}

export async function resumeSubscription(subscriptionId: string) {
  "use server";
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const updated = await prisma.subscription.updateMany({
    where: { id: subscriptionId, userId: session.user.id, deletedAt: null, status: "PAUSED" },
    data: { status: "ACTIVE", pausedAt: null },
  });
  if (!updated.count) redirect("/app/subscriptions");
  revalidatePath("/app/subscriptions");
  revalidatePath(`/app/subscriptions/${subscriptionId}`);
  revalidatePath("/app/dashboard");
}

export async function changeSubscriptionPlan(subscriptionId: string, formData: FormData) {
  "use server";
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const planId = formData.get("planId");
  if (typeof planId !== "string" || planId.length > 64) redirect(`/app/subscriptions/${subscriptionId}?error=invalid-plan`);
  const sub = await prisma.subscription.findFirst({ where: { id: subscriptionId, userId: session.user.id, status: "ACTIVE", deletedAt: null }, include: { plan: { select: { serviceId: true } } } });
  const plan = sub ? await prisma.plan.findFirst({ where: { id: planId, serviceId: sub.plan.serviceId, active: true } }) : null;
  if (!sub || !plan) redirect(`/app/subscriptions/${subscriptionId}?error=plan-unavailable`);
  await prisma.$transaction([
    prisma.subscription.update({ where: { id: sub.id }, data: { planId: plan.id, price: plan.price, currency: plan.currency, cycle: plan.cycle } }),
    prisma.notification.create({ data: { userId: session.user.id, title: "Plan modifié", message: `Votre abonnement est passé au plan ${plan.name}. Le nouveau tarif s'appliquera au prochain renouvellement.`, type: "SYSTEM" } }),
  ]);
  revalidatePath(`/app/subscriptions/${subscriptionId}`); revalidatePath("/app/subscriptions"); revalidatePath("/app/dashboard");
}

export async function cancelSubscription(subscriptionId: string) {
  "use server";
  const session = await auth();
  if (!session?.user) redirect("/login");

  const sub = await prisma.subscription.findFirst({
    where: { id: subscriptionId, userId: session.user.id, deletedAt: null, status: { in: ["ACTIVE", "PAUSED"] } },
  });

  if (!sub) {
    redirect("/app/subscriptions");
  }

  await prisma.subscription.update({
    where: { id: subscriptionId },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
    },
  });

  revalidatePath("/app/subscriptions");
  revalidatePath("/app/dashboard");
}

export async function renewNow(subscriptionId: string) {
  "use server";
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "CLIENT") redirect("/login");

  const sub = await prisma.subscription.findFirst({
    where: { id: subscriptionId, userId: session.user.id, deletedAt: null, status: { in: ["ACTIVE", "EXPIRED"] } },
    include: { plan: { include: { service: true } } },
  });

  if (!sub) {
    redirect("/app/subscriptions");
  }

  const phone = (process.env.WHATSAPP_NUMBER ?? "21625659965").replace(/\D/g, "");
  const price = new Intl.NumberFormat("fr-FR", { style: "currency", currency: sub.currency }).format(Number(sub.price));
  const message = `Bonjour, je souhaite renouveler mon abonnement SubTrack : ${sub.plan.service.name} — ${sub.plan.name} (${price} / ${sub.cycle.toLowerCase()}). Nom : ${session.user.name ?? "Client SubTrack"}. E-mail : ${session.user.email ?? ""}. Merci de me confirmer les étapes de paiement.`;
  const whatsappUrl = new URL(`https://wa.me/${phone}`);
  whatsappUrl.searchParams.set("text", message);
  redirect(whatsappUrl.toString());
}

export async function getFilteredSubscriptions(
  userId: string,
  options?: { status?: SubscriptionStatus | "ALL"; search?: string; page?: number }
) {
  const { status = "ALL", search = "", page = 1 } = options || {};
  const pageSize = 10;
  const offset = (page - 1) * pageSize;

  const where: Record<string, unknown> = { userId };

  if (status && status !== "ALL") {
    where.status = status;
  }

  if (search) {
    where.plan = {
      service: {
        name: { contains: search, mode: "insensitive" as const },
      },
    };
  }

  const [subscriptions, total] = await Promise.all([
    prisma.subscription.findMany({
      where,
      include: { plan: { include: { service: true } } },
      orderBy: { nextRenewalDate: "asc" },
      skip: offset,
      take: pageSize,
    }),
    prisma.subscription.count({ where }),
  ]);

  return { subscriptions, total, totalPages: Math.ceil(total / pageSize) };
}

export async function getSubscriptionDetail(
  subscriptionId: string,
  userId: string
) {
  const subscription = await prisma.subscription.findFirst({
    where: { id: subscriptionId, userId },
    include: { plan: { include: { service: true } } },
  });

  if (!subscription) return null;

  const [payments, servicePlans] = await Promise.all([
    prisma.payment.findMany({
      where: { subscriptionId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.plan.findMany({
      where: { serviceId: subscription.plan.serviceId, active: true },
      include: { service: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return {
    subscription,
    payments,
    servicePlans,
  };
}
