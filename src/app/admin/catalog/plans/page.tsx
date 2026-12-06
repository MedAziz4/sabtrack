import { prisma } from "@/lib/db";
import { PageTransition } from "@/components/shared/animations";
import { Card, CardContent } from "@/components/ui/primitives";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { Plus, Trash2 } from "lucide-react";
import { UiverseEditLink } from "@/components/ui/uiverse-edit-link";
import Link from "next/link";
import { archiveCatalogItem } from "@/app/admin/actions";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";

export const metadata = { title: "Plans | SubTrack Admin" };

const CYCLE_COLORS: Record<string, { variant: "default" | "info" | "success" | "warning" | "danger" }> = {
  MONTHLY: { variant: "info" },
  YEARLY: { variant: "success" },
  WEEKLY: { variant: "warning" },
  QUARTERLY: { variant: "default" },
};

export default async function AdminPlansPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; active?: string }>;
}) {
  const params = await searchParams;
  const serviceFilter = params.service || "";
  const activeFilter = params.active !== undefined ? params.active === "true" : null;

  const where: Record<string, unknown> = {};
  if (serviceFilter) where.serviceId = serviceFilter;
  if (activeFilter !== null) where.active = activeFilter;

  const [plans, services] = await Promise.all([
    prisma.plan.findMany({
      where,
      include: {
        service: { select: { id: true, name: true, slug: true } },
        _count: { select: { subscriptions: true } },
      },
      orderBy: [{ service: { name: "asc" } }, { sortOrder: "asc" }],
    }),
    prisma.service.findMany({
      where: { active: true },
      select: { id: true, name: true, slug: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <PageTransition>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-white mb-1">Plans tarifaires</h1>
          <p className="text-sm text-brand-text-muted">
            {plans.length} plan{plans.length !== 1 ? "s" : ""} au catalogue
          </p>
        </div>
        <Link
          href="/admin/catalog/plans/new"
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-brand-yellow text-black text-sm font-semibold hover:bg-brand-yellow/90 transition-colors"
        >
          <Plus className="w-4 h-4" /> Nouveau plan
        </Link>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <form className="flex flex-col sm:flex-row gap-3">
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
            <select
              name="active"
              defaultValue={activeFilter === null ? "" : String(activeFilter)}
              className="h-10 rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none"
            >
              <option value="">Tous les statuts</option>
              <option value="true">Actif</option>
              <option value="false">Inactif</option>
            </select>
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
      {plans.length === 0 ? (
        <Card>
          <EmptyState
            title="Aucun plan"
            description="Ajoutez un nouveau plan tarifaire à un service."
            action={
              <Link
                href="/admin/catalog/plans/new"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-brand-yellow text-black text-sm font-semibold"
              >
                <Plus className="w-4 h-4" /> Ajouter un plan
              </Link>
            }
          />
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border">
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Service</th>
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Nom</th>
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-right">Prix</th>
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-center">Cycle</th>
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Fonctionnalités</th>
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-center">Statut</th>
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-center">Abonnés</th>
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {plans.map((plan) => {
                    const cycleBadge = CYCLE_COLORS[plan.cycle] || { variant: "default" as const };
                    return (
                      <tr key={plan.id} className="hover:bg-brand-border/20 transition-colors">
                        <td className="px-6 py-4">
                          <span className="text-white font-medium">{plan.service.name}</span>
                        </td>
                        <td className="px-6 py-4 text-brand-text-muted">{plan.name}</td>
                        <td className="px-6 py-4 text-right font-medium text-white">
                          {Number(plan.price).toFixed(2)} {plan.currency}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Badge variant={cycleBadge.variant}>{plan.cycle}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {plan.features.slice(0, 3).map((f, i) => (
                              <span key={i} className="text-xs px-1.5 py-0.5 rounded bg-brand-border/50 text-brand-text-muted">
                                {f}
                              </span>
                            ))}
                            {plan.features.length > 3 && (
                              <span className="text-xs px-1.5 py-0.5 rounded bg-brand-border/50 text-brand-text-muted">
                                +{plan.features.length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Badge variant={plan.active ? "success" : "default"}>
                            {plan.active ? "Actif" : "Inactif"}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-center text-brand-text-muted">
                          {plan._count.subscriptions}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <UiverseEditLink href={`/admin/catalog/plans/${plan.id}`} />
                            <form action={archiveCatalogItem.bind(null, "plan", plan.id)}>
                              <ConfirmSubmitButton
                                confirmation="Supprimer ce plan ?"
                                className="text-brand-text-muted hover:text-red-400 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </ConfirmSubmitButton>
                            </form>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </PageTransition>
  );
}
