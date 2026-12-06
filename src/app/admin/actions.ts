"use server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";

async function requireAdmin(superOnly = false) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const user = await prisma.user.findFirst({
    where: { id: session.user.id, status: "ACTIVE", role: superOnly ? "SUPER_ADMIN" : { in: ["ADMIN", "SUPER_ADMIN"] } },
    select: { id: true, role: true },
  });
  if (!user) throw new Error("Accès refusé.");
  return user;
}

async function audit(actorId: string, action: string, entity: string, entityId: string) {
  await prisma.auditLog.create({ data: { userId: actorId, action, entity, entityId } });
}

export async function setClientStatus(userId: string, formData: FormData) {
  const actor = await requireAdmin();
  const status = formData.get("status");
  if (status !== "ACTIVE" && status !== "SUSPENDED") throw new Error("Statut invalide.");
  const result = await prisma.user.updateMany({ where: { id: userId, role: "CLIENT" }, data: { status, authVersion: { increment: 1 } } });
  if (!result.count) throw new Error("Client introuvable.");
  await audit(actor.id, status === "ACTIVE" ? "CLIENT_ACTIVATED" : "CLIENT_SUSPENDED", "User", userId);
  revalidatePath("/admin/clients"); revalidatePath(`/admin/clients/${userId}`);
}

export async function archiveCatalogItem(kind: "service" | "plan" | "promotion", id: string) {
  const actor = await requireAdmin();
  if (kind === "service") await prisma.service.update({ where: { id }, data: { active: false } });
  if (kind === "plan") await prisma.plan.update({ where: { id }, data: { active: false } });
  if (kind === "promotion") await prisma.promoCode.update({ where: { id }, data: { active: false } });
  await audit(actor.id, `${kind.toUpperCase()}_ARCHIVED`, kind, id);
  revalidatePath("/admin/catalog/services"); revalidatePath("/admin/catalog/plans"); revalidatePath("/admin/promotions");
}

export async function resolveTicket(ticketId: string) {
  const actor = await requireAdmin();
  const updated = await prisma.supportTicket.updateMany({ where: { id: ticketId, status: { in: ["OPEN", "IN_PROGRESS"] } }, data: { status: "RESOLVED", assignedToId: actor.id } });
  if (!updated.count) throw new Error("Ticket introuvable ou déjà fermé.");
  await audit(actor.id, "TICKET_RESOLVED", "SupportTicket", ticketId);
  revalidatePath("/admin/tickets"); revalidatePath(`/admin/tickets/${ticketId}`);
}

export async function changeAdminRole(userId: string, formData: FormData) {
  const actor = await requireAdmin(true);
  const role = formData.get("role");
  if (role !== "ADMIN" && role !== "SUPPORT" && role !== "SUPER_ADMIN") throw new Error("Rôle invalide.");
  if (userId === actor.id && role !== "SUPER_ADMIN") throw new Error("Vous ne pouvez pas retirer votre propre rôle super administrateur.");
  await prisma.user.updateMany({ where: { id: userId, role: { not: "CLIENT" } }, data: { role, authVersion: { increment: 1 } } });
  await audit(actor.id, "ADMIN_ROLE_CHANGED", "User", userId);
  revalidatePath("/admin/users");
}

export async function createAdminUser(formData: FormData) {
  const actor = await requireAdmin(true);
  const parsed = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(254), password: z.string().min(12).max(128), role: z.enum(["ADMIN", "SUPPORT", "SUPER_ADMIN"]) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Nom, e-mail, rôle ou mot de passe invalide (12 caractères minimum).");
  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) throw new Error("Cette adresse e-mail est déjà utilisée.");
  const user = await prisma.user.create({ data: { name: parsed.data.name, email, password: await bcrypt.hash(parsed.data.password, 12), role: parsed.data.role, emailVerified: new Date() } });
  await audit(actor.id, "ADMIN_USER_CREATED", "User", user.id);
  revalidatePath("/admin/users"); redirect("/admin/users");
}

export async function setSubscriptionStatus(subscriptionId: string, formData: FormData) {
  const actor = await requireAdmin();
  const status = formData.get("status");
  if (status !== "ACTIVE" && status !== "PAUSED" && status !== "CANCELLED" && status !== "EXPIRED") throw new Error("Statut invalide.");
  await prisma.subscription.update({ where: { id: subscriptionId }, data: { status, ...(status === "CANCELLED" ? { cancelledAt: new Date() } : {}), ...(status === "PAUSED" ? { pausedAt: new Date() } : {}) } });
  await audit(actor.id, "SUBSCRIPTION_STATUS_CHANGED", "Subscription", subscriptionId);
  revalidatePath("/admin/subscriptions");
}

export async function refundPayment(paymentId: string) {
  const actor = await requireAdmin();
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { subscription: { select: { userId: true } } },
  });
  if (!payment || payment.status !== "PAID" || payment.method !== "demo") throw new Error("Seul un paiement de démonstration confirmé peut être remboursé depuis cette interface.");

  await prisma.$transaction(async (tx) => {
    const result = await tx.payment.updateMany({ where: { id: paymentId, status: "PAID" }, data: { status: "REFUNDED" } });
    if (!result.count) throw new Error("Ce paiement a déjà été modifié.");
    await tx.notification.create({ data: { userId: payment.subscription.userId, title: "Remboursement enregistré", message: `Un remboursement de démonstration de ${Number(payment.amount).toFixed(2)} ${payment.currency} a été enregistré. Aucun débit réel n’a été effectué.`, type: "PAYMENT" } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "DEMO_PAYMENT_REFUNDED", entity: "Payment", entityId: paymentId } });
  });
  revalidatePath("/admin/payments");
  revalidatePath("/app/invoices");
  revalidatePath("/app/notifications");
}

async function getWhatsAppPayment(paymentId: string) {
  const payment = await prisma.payment.findUnique({ where: { id: paymentId }, include: { subscription: { include: { user: { select: { id: true } }, plan: { include: { service: { select: { name: true } } } } } } } });
  if (!payment || payment.method !== "whatsapp") throw new Error("Demande WhatsApp introuvable.");
  return payment;
}

export async function markWhatsAppRequestProcessing(paymentId: string) {
  const actor = await requireAdmin();
  const payment = await getWhatsAppPayment(paymentId);
  if (payment.status !== "PENDING") throw new Error("Cette demande n’est plus en attente.");
  await prisma.$transaction(async (tx) => {
    const changed = await tx.payment.updateMany({ where: { id: paymentId, status: "PENDING", method: "whatsapp" }, data: { status: "PROCESSING" } });
    if (!changed.count) throw new Error("La demande a déjà été modifiée.");
    await tx.notification.create({ data: { userId: payment.subscription.user.id, title: "Demande en cours", message: `Votre demande pour ${payment.subscription.plan.service.name} — ${payment.subscription.plan.name} est en cours de traitement.`, type: "PAYMENT" } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "WHATSAPP_REQUEST_PROCESSING", entity: "Payment", entityId: paymentId } });
  });
  revalidatePath("/admin/payments"); revalidatePath("/app/notifications");
}

export async function confirmWhatsAppPayment(paymentId: string) {
  const actor = await requireAdmin();
  const payment = await getWhatsAppPayment(paymentId);
  if (payment.status !== "PENDING" && payment.status !== "PROCESSING") throw new Error("Cette demande ne peut plus être confirmée.");
  const now = new Date();
  const nextRenewalDate = new Date(now);
  if (payment.subscription.cycle === "WEEKLY") nextRenewalDate.setDate(nextRenewalDate.getDate() + 7);
  else if (payment.subscription.cycle === "QUARTERLY") nextRenewalDate.setMonth(nextRenewalDate.getMonth() + 3);
  else if (payment.subscription.cycle === "YEARLY") nextRenewalDate.setFullYear(nextRenewalDate.getFullYear() + 1);
  else nextRenewalDate.setMonth(nextRenewalDate.getMonth() + 1);
  await prisma.$transaction(async (tx) => {
    const changed = await tx.payment.updateMany({ where: { id: paymentId, status: { in: ["PENDING", "PROCESSING"] }, method: "whatsapp" }, data: { status: "PAID", paidAt: now } });
    if (!changed.count) throw new Error("La demande a déjà été modifiée.");
    await tx.subscription.update({ where: { id: payment.subscriptionId }, data: { status: "ACTIVE", startDate: now, nextRenewalDate } });
    await tx.invoice.create({ data: { paymentId, subscriptionId: payment.subscriptionId, amount: payment.amount, currency: payment.currency } });
    await tx.notification.create({ data: { userId: payment.subscription.user.id, title: "Paiement confirmé", message: `Votre paiement de ${Number(payment.amount).toFixed(2)} ${payment.currency} est confirmé. Votre abonnement ${payment.subscription.plan.service.name} — ${payment.subscription.plan.name} est actif.`, type: "PAYMENT" } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "WHATSAPP_PAYMENT_CONFIRMED", entity: "Payment", entityId: paymentId } });
  });
  revalidatePath("/admin/payments"); revalidatePath("/admin/subscriptions"); revalidatePath("/app/subscriptions"); revalidatePath("/app/dashboard"); revalidatePath("/app/invoices"); revalidatePath("/app/notifications");
}

export async function rejectWhatsAppRequest(paymentId: string) {
  const actor = await requireAdmin();
  const payment = await getWhatsAppPayment(paymentId);
  if (payment.status !== "PENDING" && payment.status !== "PROCESSING") throw new Error("Cette demande ne peut plus être refusée.");
  await prisma.$transaction(async (tx) => {
    const changed = await tx.payment.updateMany({ where: { id: paymentId, status: { in: ["PENDING", "PROCESSING"] }, method: "whatsapp" }, data: { status: "FAILED" } });
    if (!changed.count) throw new Error("La demande a déjà été modifiée.");
    await tx.subscription.update({ where: { id: payment.subscriptionId }, data: { status: "CANCELLED", cancelledAt: new Date() } });
    if (payment.promoCode) await tx.promoCode.updateMany({ where: { code: payment.promoCode, usageCount: { gt: 0 } }, data: { usageCount: { decrement: 1 } } });
    await tx.notification.create({ data: { userId: payment.subscription.user.id, title: "Demande refusée", message: `Votre demande pour ${payment.subscription.plan.service.name} — ${payment.subscription.plan.name} n’a pas été confirmée. Contactez-nous sur WhatsApp pour plus d’informations.`, type: "PAYMENT" } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "WHATSAPP_REQUEST_REJECTED", entity: "Payment", entityId: paymentId } });
  });
  revalidatePath("/admin/payments"); revalidatePath("/app/subscriptions"); revalidatePath("/app/notifications");
}

export async function activateWhatsAppSubscription(userId: string, formData: FormData) {
  const actor = await requireAdmin();
  const parsed = z.object({ planId: z.string().min(1).max(64), amount: z.coerce.number().positive().max(99999999).refine((amount) => Number(amount.toFixed(2)) === amount, "Maximum deux décimales.") }).safeParse({
    planId: formData.get("planId"),
    amount: formData.get("amount"),
  });
  if (!parsed.success) throw new Error("Choisissez un forfait et saisissez le montant reçu.");

  const [client, plan] = await Promise.all([
    prisma.user.findFirst({ where: { id: userId, role: "CLIENT", status: "ACTIVE" }, select: { id: true } }),
    prisma.plan.findFirst({ where: { id: parsed.data.planId, active: true, service: { active: true } }, include: { service: { select: { name: true } } } }),
  ]);
  if (!client || !plan) throw new Error("Client ou forfait indisponible.");
  const existing = await prisma.subscription.findFirst({ where: { userId, planId: plan.id, status: { in: ["ACTIVE", "PAUSED"] }, deletedAt: null }, select: { id: true } });
  if (existing) throw new Error("Ce client possède déjà ce forfait actif.");

  const now = new Date();
  const nextRenewalDate = new Date(now);
  if (plan.cycle === "WEEKLY") nextRenewalDate.setDate(nextRenewalDate.getDate() + 7);
  else if (plan.cycle === "QUARTERLY") nextRenewalDate.setMonth(nextRenewalDate.getMonth() + 3);
  else if (plan.cycle === "YEARLY") nextRenewalDate.setFullYear(nextRenewalDate.getFullYear() + 1);
  else nextRenewalDate.setMonth(nextRenewalDate.getMonth() + 1);

  await prisma.$transaction(async (tx) => {
    const created = await tx.subscription.create({ data: { userId, planId: plan.id, price: parsed.data.amount, currency: plan.currency, cycle: plan.cycle, status: "ACTIVE", startDate: now, nextRenewalDate } });
    const payment = await tx.payment.create({ data: { subscriptionId: created.id, amount: parsed.data.amount, currency: plan.currency, status: "PAID", method: "whatsapp", paidAt: now } });
    await tx.invoice.create({ data: { paymentId: payment.id, subscriptionId: created.id, amount: parsed.data.amount, currency: plan.currency } });
    await tx.notification.create({ data: { userId, title: "Abonnement activé", message: `${plan.service.name} — ${plan.name} a été activé après confirmation de votre paiement.`, type: "PAYMENT" } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "WHATSAPP_SUBSCRIPTION_ACTIVATED", entity: "Subscription", entityId: created.id, details: JSON.stringify({ clientId: userId, planId: plan.id, amount: parsed.data.amount, currency: plan.currency }) } });
  });

  revalidatePath(`/admin/clients/${userId}`);
  revalidatePath("/admin/subscriptions");
  revalidatePath("/admin/payments");
  revalidatePath("/app/subscriptions");
  revalidatePath("/app/dashboard");
  revalidatePath("/app/notifications");
  revalidatePath("/app/invoices");
}
