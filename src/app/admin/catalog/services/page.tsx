import { prisma } from "@/lib/db";
import { PageTransition } from "@/components/shared/animations";
import { Card, CardContent } from "@/components/ui/primitives";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { Plus, Trash2 } from "lucide-react";
import { UiverseEditLink } from "@/components/ui/uiverse-edit-link";
import Link from "next/link";
import { archiveCatalogItem } from "@/app/admin/actions";
import { ServiceLogo } from "@/components/catalog/service-logo";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";

export const metadata = { title: "Services | SubTrack Admin" };

const CATEGORY_COLORS: Record<string, string> = {
  Streaming: "bg-purple-500/20 text-purple-400",
  Music: "bg-pink-500/20 text-pink-400",
  Productivity: "bg-blue-500/20 text-blue-400",
  Storage: "bg-green-500/20 text-green-400",
  Security: "bg-orange-500/20 text-orange-400",
};

export default async function AdminServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; active?: string }>;
}) {
  const params = await searchParams;
  const categoryFilter = params.category || "";
  const activeFilter = params.active !== undefined ? params.active === "true" : null;

  const where: Record<string, unknown> = {};
  if (categoryFilter) where.categoryId = categoryFilter;
  if (activeFilter !== null) where.active = activeFilter;

  const [services, categories] = await Promise.all([
    prisma.service.findMany({
      where,
      include: {
        category: true,
        _count: { select: { plans: true } },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <PageTransition>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-white mb-1">Catalogue — Services</h1>
          <p className="text-sm text-brand-text-muted">
            {services.length} service{services.length !== 1 ? "s" : ""} dans le catalogue
          </p>
        </div>
        <Link
          href="/admin/catalog/services/new"
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-brand-yellow text-black text-sm font-semibold hover:bg-brand-yellow/90 transition-colors"
        >
          <Plus className="w-4 h-4" /> Nouveau service
        </Link>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <form className="flex flex-col sm:flex-row gap-3">
            <select
              name="category"
              defaultValue={categoryFilter}
              className="h-10 rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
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

      {/* Grid */}
      {services.length === 0 ? (
        <Card>
          <EmptyState
            title="Aucun service"
            description="Commencez par ajouter un service au catalogue."
            action={
              <Link
                href="/admin/catalog/services/new"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-brand-yellow text-black text-sm font-semibold"
              >
                <Plus className="w-4 h-4" /> Ajouter un service
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {services.map((service) => (
            <Card key={service.id} hover className="group">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <ServiceLogo src={service.logo} name={service.name} size={40} />
                    <div>
                      <h3 className="text-sm font-semibold text-white">{service.name}</h3>
                      <p className="text-xs text-brand-text-muted font-mono">{service.slug}</p>
                    </div>
                  </div>
                  <Badge variant={service.active ? "success" : "default"}>
                    {service.active ? "Actif" : "Inactif"}
                  </Badge>
                </div>
                <p className="text-xs text-brand-text-muted line-clamp-2 mb-3">{service.description}</p>
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${CATEGORY_COLORS[service.category.name] || "bg-brand-border text-brand-text-muted"}`}>
                    {service.category.name}
                  </span>
                  <span className="text-xs text-brand-text-muted">
                    {service._count.plans} plan{service._count.plans !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="flex gap-2 mt-4 pt-4 border-t border-brand-border">
                  <UiverseEditLink href={`/admin/catalog/services/${service.id}`} />
                  <form action={archiveCatalogItem.bind(null, "service", service.id)}>
                    <ConfirmSubmitButton
                      confirmation="Supprimer ce service et tous ses plans ?"
                      className="h-8 px-3 rounded-lg border border-red-500/30 text-xs font-medium text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                    </ConfirmSubmitButton>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
