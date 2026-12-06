import Link from "next/link";
import { savePromotion } from "../actions";
import { PromotionForm } from "./form";
export default function NewPromotionPage() { return <main className="mx-auto max-w-2xl"><Link href="/admin/promotions" className="text-sm text-brand-yellow">← Promotions</Link><h1 className="my-4 text-2xl font-display font-bold text-white">Nouveau code promotionnel</h1><PromotionForm action={savePromotion.bind(null, null)} /></main>; }
