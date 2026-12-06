import { prisma } from "@/lib/db";
import { PageTransition } from "@/components/shared/animations";
import { Card, CardContent } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/primitives";
import { SUBSCRIPTION_STATUS_LABELS } from "@/types";
import Link from "next/link";
import { setSubscriptionStatus } from "@/app/admin/actions";

export const metadata = { title: "Abonnements | SubTrack Admin" };

export default async function AdminSubscriptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; service?: string; from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const statusFilter = params.status || "";
  const serviceFilter = params.service || "";
  const dateFrom = params.from ? new Date(params.from) : null;
  const dateTo = params.to ? new Date(params.to + "T23:59:59") : null;

  const where: Record<string, unknown> = {};
  if (statusFilter) where.status = statusFilter;
  if (serviceFilter) where.plan = { serviceId: serviceFilter };
  if (dateFrom || dateTo) {
    where.createdAt = {} as Record<string, Date>;
    if (dateFrom) (where.createdAt as Record<string, Date>).gte = dateFrom;
    if (dateTo) (where.createdAt as Record<string, Date>).lte = dateTo;
  }

  const [subscriptions, services] = await Promise.all([
    prisma.subscription.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, status: true } },
        plan: { include: { service: { select: { id: true, name: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.service.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <PageTransition>
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-white mb-1">Abonnements</h1>
        <p className="text-sm text-brand-text-muted">
          {subscriptions.length} abonnement{subscriptions.length !== 1 ? "s" : ""} trouvé{subscriptions.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <form className="flex flex-col sm:flex-row gap-3">
            <select
              name="status"
              defaultValue={statusFilter}
              className="h-10 rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none"
            >
              <option value="">Tous les statuts</option>
              {Object.entries(SUBSCRIPTION_STATUS_LABELS).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
            <select
              name="service"
              defaultValue={serviceFilter}
              className="h-10 rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none"
            >
              <option value="">Tous les services</option>
              {services.map((svc) => (
                <option key={svc.id} value={svc.id}>{svc.name}</option>
              ))}
            </select>
            <input
              type="date"
              name="from"
              defaultValue={params.from || ""}
              className="h-10 rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none"
              placeholder="Date début"
            />
            <input
              type="date"
              name="to"
              defaultValue={params.to || ""}
              className="h-10 rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none"
              placeholder="Date fin"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-lg bg-brand-yellow text-black text-sm font-semibold hover:bg-brand-yellow/90 transition-colors"
            >
              Filtrer
            </button>
          </form>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-brand-border">
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">ID</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Client</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Service</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Plan</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-right">Prix</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Cycle</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-center">Statut</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Début</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {subscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-16 text-center">
                      <p className="text-lg font-semibold text-white mb-1">Aucun abonnement trouvé</p>
                      <p className="text-sm text-brand-text-muted">Ajustez vos filtres pour voir plus de résultats.</p>
                    </td>
                  </tr>
                ) : (
                  subscriptions.map((sub) => {
                    const statusInfo = SUBSCRIPTION_STATUS_LABELS[sub.status];
                    return (
                      <tr key={sub.id} className="hover:bg-brand-border/20 transition-colors">
                        <td className="px-6 py-4 font-mono text-xs text-brand-text-muted">{sub.id.slice(0, 8)}</td>
                        <td className="px-6 py-4">
                          <Link href={`/admin/clients/${sub.user.id}`} className="text-white hover:text-brand-yellow transition-colors">
                            {sub.user.name || sub.user.email}
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-brand-text-muted">{sub.plan.service.name}</td>
                        <td className="px-6 py-4 text-white">{sub.plan.name}</td>
                        <td className="px-6 py-4 text-right font-medium text-white">
                          {Number(sub.price).toFixed(2)} {sub.currency}
                        </td>
                        <td className="px-6 py-4 text-brand-text-muted">{sub.cycle.toLowerCase()}</td>
                        <td className="px-6 py-4 text-center">
                          <Badge variant={
                            sub.status === "ACTIVE" ? "success" :
                            sub.status === "PAUSED" ? "warning" :
                            sub.status === "CANCELLED" ? "danger" : "default"
                          }>
                            {statusInfo?.label || sub.status}
                          </Badge>
                          <form action={setSubscriptionStatus.bind(null, sub.id)} className="mt-2">
                            <label htmlFor={`sub-status-${sub.id}`} className="sr-only">Modifier le statut</label>
                            <select id={`sub-status-${sub.id}`} name="status" defaultValue={sub.status} className="max-w-28 rounded border border-brand-border bg-brand-dark p-1 text-xs text-white">
                              <option value="ACTIVE">Actif</option><option value="PAUSED">En pause</option><option value="CANCELLED">Annulé</option><option value="EXPIRED">Expiré</option>
                            </select>
                            <button className="ml-1 text-xs text-brand-yellow">OK</button>
                          </form>
                        </td>
                        <td className="px-6 py-4 text-brand-text-muted">
                          {new Date(sub.startDate).toLocaleDateString("fr-FR")}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  );
}
