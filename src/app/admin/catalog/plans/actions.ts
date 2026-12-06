"use server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

const planSchema = z.object({ name: z.string().trim().min(2).max(100), serviceId: z.string().min(1), price: z.coerce.number().positive().max(99999999), currency: z.enum(["EUR", "USD", "TND"]), cycle: z.enum(["WEEKLY", "MONTHLY", "QUARTERLY", "YEARLY"]), features: z.string().max(3000), active: z.enum(["true", "false"]) });

export async function savePlan(planId: string | null, formData: FormData) {
  const session = await auth(); if (!session?.user?.id) redirect("/login");
  const actor = await prisma.user.findFirst({ where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN"] } }, select: { id: true } });
  if (!actor) throw new Error("Accès refusé.");
  const raw = Object.fromEntries(formData); const parsed = planSchema.safeParse(raw);
  if (!parsed.success) throw new Error("Vérifiez les champs du plan.");
  const service = await prisma.service.findFirst({ where: { id: parsed.data.serviceId, active: true }, select: { id: true } });
  if (!service) throw new Error("Service indisponible.");
  const features = parsed.data.features.split("\n").map((feature) => feature.trim()).filter(Boolean).slice(0, 30);
  const data = { name: parsed.data.name, serviceId: service.id, price: parsed.data.price, currency: parsed.data.currency, cycle: parsed.data.cycle, features, active: parsed.data.active === "true" };
  const plan = planId ? await prisma.plan.update({ where: { id: planId }, data }) : await prisma.plan.create({ data });
  await prisma.auditLog.create({ data: { userId: actor.id, action: planId ? "PLAN_UPDATED" : "PLAN_CREATED", entity: "Plan", entityId: plan.id } });
  revalidatePath("/catalogue"); revalidatePath("/admin/catalog/plans"); redirect("/admin/catalog/plans");
}
