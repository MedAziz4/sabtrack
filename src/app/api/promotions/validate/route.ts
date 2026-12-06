import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({ planId: z.string().min(1).max(64), code: z.string().trim().toUpperCase().min(1).max(50) });

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "CLIENT") return NextResponse.json({ error: "Connectez-vous pour appliquer un code promo." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Code promo invalide." }, { status: 400 });

  const plan = await prisma.plan.findFirst({ where: { id: parsed.data.planId, active: true, service: { active: true } }, select: { price: true, currency: true } });
  if (!plan) return NextResponse.json({ error: "Forfait indisponible." }, { status: 404 });
  const now = new Date();
  const promo = await prisma.promoCode.findFirst({ where: { code: parsed.data.code, active: true, validFrom: { lte: now }, validUntil: { gte: now } } });
  if (!promo) return NextResponse.json({ error: "Code promo invalide ou expiré." }, { status: 400 });
  if (promo.maxUsage !== null && promo.usageCount >= promo.maxUsage) return NextResponse.json({ error: "Ce code promo a atteint sa limite d’utilisation." }, { status: 400 });
  if (promo.discountType === "FIXED_AMOUNT" && promo.currency !== plan.currency) return NextResponse.json({ error: "Ce code promo ne correspond pas à la devise du forfait." }, { status: 400 });

  const base = Number(plan.price);
  const discount = Math.min(base, Number((promo.discountType === "PERCENTAGE" ? base * Number(promo.discountValue) / 100 : Number(promo.discountValue)).toFixed(2)));
  return NextResponse.json({ code: promo.code, discount, price: Math.max(0, Number((base - discount).toFixed(2))), currency: plan.currency });
}
