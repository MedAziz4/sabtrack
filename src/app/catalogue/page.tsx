import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/primitives";
import { Button } from "@/components/ui/primitives";
import Link from "next/link";
import { Star } from "lucide-react";
import { formatBillingCycle, formatPrice } from "@/lib/utils";
import { ServiceLogo } from "@/components/catalog/service-logo";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { UiverseLikeButton } from "@/components/catalog/uiverse-like-button";

export default async function CataloguePage() {
  const categories = await prisma.category.findMany({
    where: { active: true },
    include: {
      services: {
        where: { active: true },
        include: { plans: { where: { active: true }, orderBy: { sortOrder: "asc" } } },
      },
    },
    orderBy: { displayOrder: "asc" },
  });
  const visibleCategories = categories
    .map((category) => ({ ...category, services: category.services.filter((service) => service.plans.length > 0) }))
    .filter((category) => category.services.length > 0);

  return (
    <div className="min-h-screen bg-brand-black">
      {/* Navbar */}
      <nav className="border-b border-brand-border bg-brand-black/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-green flex items-center justify-center">
              <Star className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-lg text-white">SubTrack</span>
          </Link>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <Link href="/login" className="text-sm text-brand-text-muted hover:text-white">Connexion</Link>
            <Link href="/register"><Button size="sm">S&apos;inscrire</Button></Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-display font-bold text-white mb-4">Catalogue des services</h1>
          <p className="text-brand-text-muted max-w-2xl mx-auto">Choisissez un service et un forfait, puis contactez notre administrateur sur WhatsApp pour convenir du paiement. Votre abonnement sera activé après confirmation.</p>
        </div>

        {visibleCategories.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-brand-text-muted">Aucun forfait n&apos;est disponible pour le moment. Revenez bientôt.</CardContent>
          </Card>
        ) : <div className="grid items-start gap-8 md:grid-cols-2">
          {visibleCategories.map((cat) => (
            <div key={cat.id}>
              <h2 className="text-2xl font-display font-bold text-white mb-4">{cat.name}</h2>
              <div className="space-y-4">
              {cat.services.map((svc) => (
                  <Card key={svc.id} hover>
                    <CardHeader className="flex flex-row items-center gap-4">
                      <ServiceLogo src={svc.logo} name={svc.name} size={48} />
                      <div className="flex-1">
                        <CardTitle>{svc.name}</CardTitle>
                        <CardDescription>{svc.description}</CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-3">
                        {svc.plans.map((plan) => (
                          <div key={plan.id} className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-brand-border/20 border border-brand-border/50">
                            <div>
                              <p className="text-sm font-medium text-white">{plan.name}</p>
                              <div className="flex flex-wrap gap-1.5 mt-1">
                                {plan.features.slice(0, 3).map((f) => (
                                  <span key={f} className="text-[10px] px-1.5 py-0.5 rounded bg-brand-green/10 text-brand-green-light border border-brand-green/20">{f}</span>
                                ))}
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-white">{formatPrice(Number(plan.price), plan.currency)}<span className="text-xs text-brand-text-muted">/{formatBillingCycle(plan.cycle)}</span></p>
                            </div>
                            <UiverseLikeButton id={plan.id} />
                          </div>
                        ))}
                      </div>
                      <Link href={`/subscriptions/${svc.slug}`} className="mt-4 inline-flex text-sm font-medium text-brand-green hover:text-brand-green-light">Voir le service et souscrire →</Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>}
      </div>
    </div>
  );
}
