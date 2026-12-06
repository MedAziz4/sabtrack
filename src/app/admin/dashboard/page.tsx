import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { CountUp, StaggerContainer, StaggerItem } from "@/components/shared/animations";
import { DollarSign, Users, Activity, TrendingUp, CreditCard, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { AdminCharts } from "@/components/admin/admin-charts";

export default async function AdminDashboardPage() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const chartMonths = Array.from({ length: 12 }, (_, index) => {
    const start = new Date(now.getFullYear(), now.getMonth() - 11 + index, 1);
    const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
    return { start, end, month: start.toLocaleDateString("fr-FR", { month: "short" }) };
  });

  const [
    totalClients,
    totalSubscriptions,
    activeSubscriptions,
    monthlyRevenue,
    yearlyRevenue,
    recentSubscriptions,
    recentPayments,
    churnedCount,
    monthlyChartValues,
    activeSubDetails,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "CLIENT", status: "ACTIVE" } }),
    prisma.subscription.count(),
    prisma.subscription.count({ where: { status: "ACTIVE" } }),
    prisma.payment.aggregate({ where: { status: "PAID", currency: "EUR", createdAt: { gte: monthStart } }, _sum: { amount: true } }),
    prisma.payment.aggregate({ where: { status: "PAID", currency: "EUR", createdAt: { gte: yearStart } }, _sum: { amount: true } }),
    prisma.subscription.findMany({ where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }, include: { user: true, plan: { include: { service: true } } }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.payment.findMany({ where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }, include: { subscription: { include: { user: true, plan: { include: { service: true } } } } }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.subscription.count({ where: { status: "CANCELLED", updatedAt: { gte: monthStart } } }),
    Promise.all(chartMonths.map(async ({ start, end }) => {
      const [revenue, subscriptions] = await Promise.all([
        prisma.payment.aggregate({ where: { status: "PAID", currency: "EUR", createdAt: { gte: start, lt: end } }, _sum: { amount: true } }),
        prisma.subscription.count({ where: { createdAt: { gte: start, lt: end } } }),
      ]);
      return { revenue: Number(revenue._sum.amount ?? 0), subscriptions };
    })),
    prisma.subscription.findMany({ where: { status: "ACTIVE" }, select: { price: true, cycle: true, currency: true, plan: { select: { service: { select: { name: true } } } } } }),
  ]);

  const monthlyData = chartMonths.map((period, index) => ({
    month: period.month,
    revenue: monthlyChartValues[index]?.revenue ?? 0,
    subscriptions: monthlyChartValues[index]?.subscriptions ?? 0,
  }));
  const serviceCounts = activeSubDetails.reduce<Record<string, number>>((counts, sub) => {
    counts[sub.plan.service.name] = (counts[sub.plan.service.name] ?? 0) + 1;
    return counts;
  }, {});
  const pieData = Object.entries(serviceCounts).map(([name, value]) => ({ name, value }));

  const mrr = activeSubDetails.reduce((sum, sub) => {
    const amount = Number(sub.price);
    const monthlyAmount = sub.cycle === "YEARLY" ? amount / 12 : sub.cycle === "QUARTERLY" ? amount / 3 : sub.cycle === "WEEKLY" ? amount * 52 / 12 : amount;
    return sum + (sub.currency === "EUR" ? monthlyAmount : 0);
  }, 0);
  const totalSubs = totalSubscriptions;
  const churnRate = totalSubs > 0 ? (churnedCount / totalSubs) * 100 : 0;
  const newClientsThisMonth = await prisma.user.count({ where: { role: "CLIENT", createdAt: { gte: monthStart } } });

  const stats = [
    { label: "Revenus du mois", value: Number(monthlyRevenue._sum.amount || 0), icon: DollarSign, suffix: "€" },
    { label: "MRR", value: mrr, icon: TrendingUp, suffix: "€" },
    { label: "Revenus annuels", value: Number(yearlyRevenue._sum.amount || 0), icon: CreditCard, suffix: "€" },
    { label: "Clients actifs", value: totalClients, icon: Users },
    { label: "Abonnements actifs", value: activeSubscriptions, icon: Activity },
    { label: "Taux de churn", value: churnRate, icon: AlertCircle, suffix: "%", decimals: 1 },
    { label: "Nouveaux clients (mois)", value: newClientsThisMonth, icon: Users },
  ];

  return (
    <StaggerContainer>
      <StaggerItem>
        <div className="mb-8">
          <h1 className="text-2xl font-display font-bold text-white mb-1">Vue d&apos;ensemble</h1>
          <p className="text-sm text-brand-text-muted">KPIs et activité récente de la plateforme.</p>
        </div>
      </StaggerItem>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {stats.map((stat) => (
          <StaggerItem key={stat.label}>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-brand-text-muted mb-1">{stat.label}</p>
                    <p className="text-xl font-bold font-display text-white">
                      <CountUp end={stat.value} decimals={stat.decimals || 0} suffix={stat.suffix || ""} />
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-brand-yellow/10 border border-brand-yellow/20 flex items-center justify-center text-brand-yellow">
                    <stat.icon className="w-4 h-4" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader><CardTitle>Revenus en EUR (12 mois)</CardTitle></CardHeader>
          <CardContent><AdminCharts monthlyData={monthlyData} pieData={pieData} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Activité récente</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-brand-text-muted uppercase tracking-wider mb-2">Nouveaux abonnements</h4>
              {recentSubscriptions.map((sub) => (
                <div key={sub.id} className="flex items-center justify-between p-3 rounded-lg bg-brand-border/20 border border-brand-border/50">
                  <div>
                    <p className="text-sm text-white">{sub.user.name || sub.user.email}</p>
                    <p className="text-xs text-brand-text-muted">{sub.plan.service.name} — {sub.plan.name}</p>
                  </div>
                  <Badge variant="success">Actif</Badge>
                </div>
              ))}
              <h4 className="text-xs font-semibold text-brand-text-muted uppercase tracking-wider mb-2 mt-4">Paiements récents</h4>
              {recentPayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-brand-border/20 border border-brand-border/50">
                  <div>
                    <p className="text-sm text-white">{p.subscription.user.name || p.subscription.user.email}</p>
                    <p className="text-xs text-brand-text-muted">{p.subscription.plan.service.name}</p>
                  </div>
                  <span className="text-sm font-medium text-white">{Number(p.amount).toFixed(2)}€</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </StaggerContainer>
  );
}
