"use client";

import { motion } from "framer-motion";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { SubscriptionStatus, SUBSCRIPTION_STATUS_LABELS } from "@/types";

interface Subscription {
  id: string;
  plan: { name: string; service: { name: string; logo: string } };
  price: number;
  currency: string;
  cycle: string;
  status: SubscriptionStatus;
  nextRenewalDate: Date;
}

export function ClientSubscriptions({ subscriptions, locale = "fr" }: { subscriptions: Subscription[]; locale?: string }) {
  if (subscriptions.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-brand-text-muted">Aucun abonnement actif.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {subscriptions.map((sub) => (
        <motion.div
          key={sub.id}
          whileHover={{ scale: 1.01 }}
          className="flex items-center justify-between p-4 rounded-xl bg-brand-border/20 border border-brand-border/50 hover:border-brand-green/30 transition-all duration-200"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-brand-dark border border-brand-border flex items-center justify-center text-sm font-bold text-white">
              {sub.plan.service.name[0]}
            </div>
            <div>
              <p className="text-sm font-medium text-white">{sub.plan.service.name}</p>
              <p className="text-xs text-brand-text-muted">{sub.plan.name} · {sub.cycle === "MONTHLY" ? "Mensuel" : "Annuel"}</p>
            </div>
          </div>
          <div className="text-right flex items-center gap-3">
            <div>
              <p className="text-sm font-bold text-white">{formatCurrency(sub.price, sub.currency, locale)}</p>
              <p className="text-xs text-brand-text-muted">Renouvellement {formatDate(sub.nextRenewalDate, undefined, locale)}</p>
            </div>
            <span className={cn("text-[10px] px-2 py-1 rounded-full font-medium", SUBSCRIPTION_STATUS_LABELS[sub.status]?.color)}>
              {SUBSCRIPTION_STATUS_LABELS[sub.status]?.label}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
