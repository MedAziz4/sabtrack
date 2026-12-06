"use server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

const schema = z.object({ code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,50}$/), discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]), discountValue: z.coerce.number().positive().max(100000), currency: z.enum(["EUR", "USD", "TND"]), validFrom: z.string().min(1).refine((v) => !Number.isNaN(Date.parse(v))), validUntil: z.string().min(1).refine((v) => !Number.isNaN(Date.parse(v))), maxUsage: z.union([z.literal(""), z.coerce.number().int().positive()]), active: z.enum(["true", "false"]) }).refine((v) => new Date(v.validUntil) > new Date(v.validFrom), { path: ["validUntil"], message: "La date de fin doit suivre la date de début." }).refine((v) => v.discountType !== "PERCENTAGE" || v.discountValue <= 100, { path: ["discountValue"], message: "Le pourcentage maximal est 100." });

export async function savePromotion(promoId: string | null, formData: FormData) {
  const session = await auth(); if (!session?.user?.id) redirect("/login");
  const actor = await prisma.user.findFirst({ where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN"] } }, select: { id: true } });
  if (!actor) throw new Error("Accès refusé.");
  const raw = Object.fromEntries(formData);
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Vérifiez le formulaire.");
  const v = parsed.data;
  const data = { code: v.code, discountType: v.discountType, discountValue: v.discountValue, currency: v.discountType === "FIXED_AMOUNT" ? v.currency : null, validFrom: new Date(v.validFrom), validUntil: new Date(v.validUntil), maxUsage: v.maxUsage === "" ? null : v.maxUsage, active: v.active === "true" };
  const promo = promoId ? await prisma.promoCode.update({ where: { id: promoId }, data }) : await prisma.promoCode.create({ data });
  await prisma.auditLog.create({ data: { userId: actor.id, action: promoId ? "PROMO_UPDATED" : "PROMO_CREATED", entity: "PromoCode", entityId: promo.id } });
  revalidatePath("/admin/promotions"); redirect("/admin/promotions");
}
