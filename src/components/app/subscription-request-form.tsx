"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Loader2, BadgeCheck, TicketPercent } from "lucide-react";
import { contactAdminOnWhatsApp } from "@/app/app/subscriptions/new/actions";
import { formatPrice } from "@/lib/utils";

type PromoResult = { code: string; discount: number; price: number; currency: string };

export function SubscriptionRequestForm({ planId, basePrice, currency, error }: { planId: string; basePrice: number; currency: string; error?: string | null }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<PromoResult | null>(null);
  const [message, setMessage] = useState(error ?? "");
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) { setResult(null); setMessage(""); setChecking(false); return; }
    let cancelled = false;
    setResult(null);
    setChecking(true);
    setMessage("");
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/promotions/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ planId, code: normalized }) });
        const payload = await response.json();
        if (cancelled) return;
        if (!response.ok) { setResult(null); setMessage(payload.error ?? "Code promo invalide."); }
        else { setResult(payload as PromoResult); setMessage("Code promo appliqué."); }
      } catch { if (!cancelled) { setResult(null); setMessage("Vérification impossible. Réessayez."); } }
      finally { if (!cancelled) setChecking(false); }
    }, 350);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [code, planId]);

  return <form action={contactAdminOnWhatsApp} className="mt-6 space-y-4">
    <input type="hidden" name="planId" value={planId}/>
    <label htmlFor="promoCode" className="block text-sm font-medium text-white">Code promo (facultatif)
      <span className="relative mt-1 block"><TicketPercent className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-text-muted"/><input id="promoCode" name="promoCode" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} maxLength={50} autoComplete="off" className="h-11 w-full rounded-lg border border-brand-border bg-brand-black pl-10 pr-3 text-white" placeholder="Saisir votre code"/></span>
    </label>
    {(checking || message) && <p role="status" className={`flex items-center gap-2 text-sm ${result ? "text-brand-green" : "text-brand-text-muted"}`}>{checking ? <Loader2 className="h-4 w-4 animate-spin"/> : result ? <BadgeCheck className="h-4 w-4"/> : null}{checking ? "Vérification du code…" : message}</p>}
    {result && <div className="flex items-center justify-between rounded-lg border border-brand-green/30 bg-brand-green/10 p-3 text-sm"><span className="text-brand-text-muted">Remise ({result.code})</span><span className="font-semibold text-brand-green">−{formatPrice(result.discount, currency)}</span></div>}
    <div className="flex items-center justify-between border-t border-brand-border pt-4"><span className="text-sm text-brand-text-muted">Montant à régler</span><span className="text-xl font-bold text-white">{formatPrice(result?.price ?? basePrice, currency)}</span></div>
    <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-3 font-semibold text-black hover:bg-[#20bd5a]"><MessageCircle className="h-5 w-5"/>Envoyer la demande et continuer sur WhatsApp</button>
    <p className="text-xs text-brand-text-muted">Votre demande sera enregistrée « en attente ». L’abonnement sera activé après confirmation manuelle du paiement par l’administrateur.</p>
  </form>;
}
