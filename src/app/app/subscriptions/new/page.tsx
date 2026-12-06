import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { redirect, notFound } from "next/navigation";
import { SubscriptionRequestForm } from "@/components/app/subscription-request-form";
import { UiverseBackLink } from "@/components/ui/uiverse-back-link";

export default async function NewSubscriptionPage({ searchParams }: { searchParams: Promise<{ plan?: string; error?: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const { plan: planId, error } = await searchParams;
  if (!planId) redirect("/catalogue");
  const plan = await prisma.plan.findFirst({ where: { id: planId, active: true, service: { active: true } }, include: { service: true } });
  if (!plan) notFound();
  const errorMessage = error === "promo-currency"
    ? "Ce code promo n’est pas valable pour la devise du forfait."
    : error === "contact"
      ? "Le numéro WhatsApp de l’administrateur n’est pas configuré."
        : error === "promo"
        ? "Code promo invalide, expiré ou épuisé."
        : null;

  return <main className="mx-auto max-w-2xl space-y-6"><div><UiverseBackLink href={`/subscriptions/${plan.service.slug}`}>Retour à {plan.service.name}</UiverseBackLink><h1 className="mt-4 text-2xl font-display font-bold text-white">Demander cet abonnement</h1><p className="mt-1 text-sm text-brand-text-muted">Saisissez un code promo pour voir immédiatement le montant remisé, puis envoyez votre demande à l’administrateur.</p></div><section className="rounded-2xl border border-brand-border bg-brand-dark p-6"><p className="text-sm text-brand-text-muted">Votre choix</p><h2 className="mt-1 text-lg font-semibold text-white">{plan.service.name} — {plan.name}</h2><p className="mt-2 text-sm text-brand-text-muted">Prix du forfait : {formatPrice(Number(plan.price), plan.currency)} / {plan.cycle.toLowerCase()}</p>{errorMessage && <p role="alert" className="mt-3 text-sm text-red-400">{errorMessage}</p>}<SubscriptionRequestForm planId={plan.id} basePrice={Number(plan.price)} currency={plan.currency}/></section></main>;
}
