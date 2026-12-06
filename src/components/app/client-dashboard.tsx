import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { CountUp, StaggerContainer, StaggerItem } from "@/components/shared/animations";
import { DollarSign, TrendingUp, Bell, Activity, Calendar } from "lucide-react";
import { ClientSubscriptions } from "@/components/app/client-subscriptions";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { formatBillingCycle, formatPrice } from "@/lib/utils";
import { UiverseLikeButton } from "@/components/catalog/uiverse-like-button";

interface ClientDashboardProps {
  userId: string;
  locale: string;
}

export async function ClientDashboard({ userId, locale }: ClientDashboardProps) {
  const [
    subscriptions,
    upcomingRenewals,
    monthlySpending,
    offers,
  ] = await Promise.all([
    prisma.subscription.findMany({
      where: { userId, status: "ACTIVE" },
      include: { plan: { include: { service: true } } },
      orderBy: { nextRenewalDate: "asc" },
    }),
    prisma.subscription.findMany({
      where: { userId, status: "ACTIVE", nextRenewalDate: { lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } },
      include: { plan: { include: { service: true } } },
      orderBy: { nextRenewalDate: "asc" },
      take: 5,
    }),
    prisma.payment.groupBy({
      by: ["createdAt"],
      where: { subscription: { userId }, status: "PAID", currency: "EUR", createdAt: { gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } },
      _sum: { amount: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.plan.findMany({
      where: { active: true, service: { active: true } },
      include: { service: { select: { name: true, slug: true, logo: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 6,
    }),
  ]);

  const monthlyCost = (price: number, cycle: string) => cycle === "YEARLY" ? price / 12 : cycle === "QUARTERLY" ? price / 3 : cycle === "WEEKLY" ? price * 52 / 12 : price;
  const totalMonthly = subscriptions.reduce((sum, s) => sum + (s.currency === "EUR" ? monthlyCost(Number(s.price), s.cycle) : 0), 0);
  const clientSubscriptions = subscriptions.map((subscription) => ({ ...subscription, price: Number(subscription.price) }));
  const monthlySpendingData = monthlySpending.map((entry) => ({ ...entry, _sum: { amount: entry._sum.amount === null ? null : Number(entry._sum.amount) } }));
  const totalAnnual = totalMonthly * 12;
  const serviceBreakdown: Record<string, { name: string; amount: number; count: number }> = {};
  subscriptions.forEach((s) => {
    const key = s.plan.service.name;
    if (!serviceBreakdown[key]) serviceBreakdown[key] = { name: key, amount: 0, count: 0 };
    if (s.currency === "EUR") serviceBreakdown[key].amount += monthlyCost(Number(s.price), s.cycle);
    serviceBreakdown[key].count += 1;
  });

  const stats = [
    { label: "Abonnements actifs", value: subscriptions.length, icon: Activity, prefix: "", suffix: "" },
    { label: "Dépense mensuelle", value: totalMonthly, icon: DollarSign, prefix: "", suffix: "€", decimals: 2 },
    { label: "Dépense annuelle", value: totalAnnual, icon: TrendingUp, prefix: "", suffix: "€", decimals: 2 },
    { label: "Échéances à venir", value: upcomingRenewals.length, icon: Calendar, prefix: "", suffix: "" },
  ];

  return (
    <StaggerContainer>
      <StaggerItem>
        <div className="mb-8">
          <h1 className="text-2xl font-display font-bold text-white mb-1">Accueil client</h1>
          <p className="text-sm text-brand-text-muted">Retrouvez vos abonnements et découvrez les offres disponibles.</p>
        </div>
      </StaggerItem>

      <StaggerItem>
        <section className="mb-8 rounded-2xl border border-brand-border bg-brand-dark/60 p-5 md:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-display font-semibold text-white"><ShoppingBag className="h-5 w-5 text-brand-green" /> Offres à découvrir</h2>
              <p className="mt-1 text-sm text-brand-text-muted">Choisissez un forfait et contactez l’administrateur pour finaliser votre abonnement.</p>
            </div>
            <Link href="/catalogue" className="inline-flex items-center gap-2 text-sm font-medium text-brand-green hover:text-brand-green-light">Tout le catalogue <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {offers.length ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {offers.map((plan) => (
                <article key={plan.id} className="flex min-w-0 flex-col rounded-xl border border-brand-border bg-brand-black/40 p-4">
                  <div className="flex items-start justify-between gap-2"><p className="text-xs font-medium text-brand-green">{plan.service.name}</p><UiverseLikeButton id={plan.id} /></div>
                  <h3 className="mt-1 truncate font-semibold text-white">{plan.name}</h3>
                  <p className="mt-3 text-lg font-bold text-white">{formatPrice(Number(plan.price), plan.currency)}<span className="ml-1 text-xs font-normal text-brand-text-muted">/ {formatBillingCycle(plan.cycle)}</span></p>
                  <Link href={`/subscriptions/${plan.service.slug}`} className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-brand-green px-3 py-2 text-sm font-semibold text-white transition hover:bg-brand-green-light">Choisir cette offre</Link>
                </article>
              ))}
            </div>
          ) : <p className="rounded-lg border border-dashed border-brand-border p-5 text-sm text-brand-text-muted">Aucune offre disponible pour le moment.</p>}
        </section>
      </StaggerItem>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <StaggerItem key={stat.label}>
            <Card hover>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-brand-text-muted mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold font-display text-white">
                      {stat.prefix}
                      <CountUp end={stat.value} decimals={stat.decimals || 0} />
                      {stat.suffix}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-brand-green/10 border border-brand-green/20 flex items-center justify-center text-brand-green">
                    <stat.icon className="w-5 h-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>
        ))}
      </div>

      {/* Charts & Lists */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Dépenses en EUR sur 12 mois</CardTitle>
          </CardHeader>
          <CardContent>
            <MonthlySpendingChart data={monthlySpendingData} locale={locale} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Répartition par service</CardTitle>
          </CardHeader>
          <CardContent>
            <ServiceBreakdown breakdown={serviceBreakdown} totalMonthly={totalMonthly} />
          </CardContent>
        </Card>
      </div>

      {/* Upcoming renewals & Quick list */}
      <div className="grid lg:grid-cols-2 gap-6">
        {upcomingRenewals.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center gap-2">
              <Bell className="w-5 h-5 text-brand-yellow" />
              <CardTitle>Échéances proches</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingRenewals.map((sub) => {
                  const daysLeft = Math.ceil((sub.nextRenewalDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  return (
                    <div key={sub.id} className="flex items-center justify-between p-3 rounded-lg bg-brand-border/20 border border-brand-border/50">
                      <div>
                        <p className="text-sm font-medium text-white">{sub.plan.service.name}</p>
                        <p className="text-xs text-brand-text-muted">{sub.plan.name}</p>
                      </div>
                      <span className={daysLeft <= 1 ? "text-red-400" : "text-brand-yellow text-xs font-medium"}>
                        {daysLeft <= 0 ? "Aujourd'hui" : `Dans ${daysLeft}j`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader>
            <CardTitle>Mes abonnements actifs</CardTitle>
          </CardHeader>
          <CardContent>
            <ClientSubscriptions subscriptions={clientSubscriptions} locale={locale} />
          </CardContent>
        </Card>
      </div>
    </StaggerContainer>
  );
}

function MonthlySpendingChart({ data, locale }: { data: { createdAt: Date; _sum: { amount: number | null } }[]; locale: string }) {
  const months: Record<string, number> = {};
  for (let i = 11; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = d.toLocaleString(locale === "en" ? "en-US" : locale === "ar-TN" ? "ar-TN" : "fr-FR", { month: "short" });
    months[key] = 0;
  }
  data.forEach((d) => {
    const key = d.createdAt.toLocaleString(locale === "en" ? "en-US" : locale === "ar-TN" ? "ar-TN" : "fr-FR", { month: "short" });
    months[key] = (months[key] || 0) + Number(d._sum.amount || 0);
  });

  const max = Math.max(...Object.values(months), 1);

  return (
    <div className="h-[250px] flex items-end gap-2">
      {Object.entries(months).map(([month, value]) => (
        <div key={month} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full bg-brand-green rounded-t-md transition-all duration-500 hover:bg-brand-green-light"
            style={{ height: `${(value / max) * 100}%`, minHeight: value > 0 ? "4px" : "0" }}
          />
          <span className="text-[10px] text-brand-text-muted">{month}</span>
        </div>
      ))}
    </div>
  );
}

function ServiceBreakdown({ breakdown, totalMonthly }: { breakdown: Record<string, { name: string; amount: number; count: number }>; totalMonthly: number }) {
  const entries = Object.values(breakdown).sort((a, b) => b.amount - a.amount);
  const colors = ["bg-brand-green", "bg-brand-yellow", "bg-blue-500", "bg-purple-500", "bg-red-500", "bg-orange-500"];

  return (
    <div className="space-y-4">
      {entries.map((entry, i) => {
        const pct = totalMonthly > 0 ? (entry.amount / totalMonthly) * 100 : 0;
        return (
          <div key={entry.name}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${colors[i % colors.length]}`} />
                <span className="text-sm text-white">{entry.name}</span>
              </div>
              <span className="text-xs text-brand-text-muted">{pct.toFixed(0)}% · {entry.count}</span>
            </div>
            <div className="w-full bg-brand-border/30 rounded-full h-2">
              <div className={`h-2 rounded-full ${colors[i % colors.length]} transition-all duration-500`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
