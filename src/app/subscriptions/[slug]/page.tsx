import prisma from "@/lib/db";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { ServiceLogo } from "@/components/catalog/service-logo";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { PlanPurchaseSelector } from "@/components/catalog/plan-purchase-selector";
import { UiverseBackLink } from "@/components/ui/uiverse-back-link";

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await prisma.service.findUnique({
    where: { slug },
    include: { plans: { where: { active: true }, orderBy: { sortOrder: "asc" } }, category: true },
  });

  if (!service || !service.active) notFound();
  const session = await auth();

  return (
    <div className="min-h-screen bg-brand-black">
      <nav className="border-b border-brand-border bg-brand-black/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <UiverseBackLink href="/catalogue">Retour au catalogue</UiverseBackLink>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-green flex items-center justify-center">
                <Star className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-lg text-white">SubTrack</span>
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-start gap-6 mb-12">
          <ServiceLogo src={service.logo} name={service.name} size={80} />
          <div>
            <h1 className="text-4xl font-display font-bold text-white mb-2">{service.name}</h1>
            <p className="text-brand-text-muted">{service.description}</p>
            {service.websiteUrl && <a href={service.websiteUrl} target="_blank" rel="noreferrer" className="text-sm text-brand-green hover:text-brand-green-light mt-2 inline-block">Site officiel →</a>}
          </div>
        </div>

        <h2 className="text-2xl font-display font-bold text-white mb-6">Plans disponibles</h2>
        <PlanPurchaseSelector
          isSignedIn={Boolean(session?.user?.id)}
          plans={service.plans.map((plan) => ({ ...plan, price: Number(plan.price) }))}
        />
      </div>
    </div>
  );
}
