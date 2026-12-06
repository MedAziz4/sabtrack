import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PromotionForm } from "../new/form";
import { savePromotion } from "../actions";
export default async function EditPromotionPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; const promo = await prisma.promoCode.findUnique({ where: { id } }); if (!promo) notFound(); return <main className="mx-auto max-w-2xl"><Link href="/admin/promotions" className="text-sm text-brand-yellow">← Promotions</Link><h1 className="my-4 text-2xl font-display font-bold text-white">Modifier {promo.code}</h1><PromotionForm promo={promo} action={savePromotion.bind(null, promo.id)} /></main>; }
