"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBillingCycle, formatPrice } from "@/lib/utils";

type PlanOption = {
  id: string;
  name: string;
  price: number;
  currency: string;
  cycle: string;
  features: string[];
};

const cycleOrder = ["MONTHLY", "QUARTERLY", "YEARLY", "WEEKLY"];

export function PlanPurchaseSelector({ plans, isSignedIn }: {
  plans: PlanOption[];
  isSignedIn: boolean;
}) {
  const cycles = useMemo(() => cycleOrder.filter((cycle) => plans.some((plan) => plan.cycle === cycle)), [plans]);
  const [selectedCycle, setSelectedCycle] = useState(cycles[0] ?? "MONTHLY");
  const availablePlans = plans.filter((plan) => plan.cycle === selectedCycle);

  if (!plans.length) return <p className="text-brand-text-muted">Aucun forfait n’est actuellement disponible pour ce service.</p>;

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Choisir la fréquence de facturation">
        {cycles.map((cycle) => (
          <button
            key={cycle}
            type="button"
            aria-pressed={selectedCycle === cycle}
            onClick={() => setSelectedCycle(cycle)}
            className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${selectedCycle === cycle
              ? "border-brand-green bg-brand-green/10 text-brand-green shadow-sm shadow-brand-green/10"
              : "border-brand-border bg-brand-dark text-brand-text-muted hover:border-brand-green/40 hover:bg-brand-green/5 hover:text-brand-green-light"}`}
          >
            {formatBillingCycle(cycle)}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {availablePlans.map((plan) => {
          const orderUrl = `/app/subscriptions/new?plan=${encodeURIComponent(plan.id)}`;
          const destination = isSignedIn ? orderUrl : `/login?callbackUrl=${encodeURIComponent(orderUrl)}`;
          return (
            <article key={plan.id} className="flex flex-col rounded-2xl border border-brand-border bg-brand-dark p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-green/50 hover:shadow-xl hover:shadow-brand-green/10">
              <h3 className="text-lg font-display font-semibold text-white">{plan.name}</h3>
              <p className="mt-4 text-3xl font-display font-bold text-white">
                {formatPrice(plan.price, plan.currency)}
                <span className="ml-1 text-sm font-medium text-brand-text-muted">/ {formatBillingCycle(plan.cycle)}</span>
              </p>
              <ul className="my-6 flex-1 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-brand-text-muted">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" />{feature}
                  </li>
                ))}
              </ul>
              <Link href={destination}>
                <Button className="w-full">Continuer la commande <ChevronRight className="h-4 w-4" /></Button>
              </Link>
            </article>
          );
        })}
      </div>
      <p className="mt-5 text-sm text-brand-text-muted">Sélectionnez une fréquence, choisissez le forfait qui vous convient, puis envoyez votre demande de commande.</p>
    </div>
  );
}
