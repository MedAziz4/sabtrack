import { prisma } from "@/lib/db";
import { PageTransition } from "@/components/shared/animations";
import { Card, CardContent } from "@/components/ui/primitives";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { Plus, Trash2 } from "lucide-react";
import { UiverseEditLink } from "@/components/ui/uiverse-edit-link";
import Link from "next/link";
import { archiveCatalogItem } from "@/app/admin/actions";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";

export const metadata = { title: "Promotions | SubTrack Admin" };

export default async function AdminPromotionsPage({
  searchParams,
}: {
  searchParams: Promise<{ active?: string }>;
}) {
  const params = await searchParams;
  const activeFilter = params.active !== undefined ? params.active === "true" : null;

  const where: Record<string, unknown> = {};
  if (activeFilter !== null) where.active = activeFilter;

  const promoCodes = await prisma.promoCode.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return (
    <PageTransition>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-white mb-1">Codes promotionnels</h1>
          <p className="text-sm text-brand-text-muted">
            {promoCodes.length} code{promoCodes.length !== 1 ? "s" : ""} créé{promoCodes.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/admin/promotions/new"
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-brand-yellow text-black text-sm font-semibold hover:bg-brand-yellow/90 transition-colors"
        >
          <Plus className="w-4 h-4" /> Nouveau code
        </Link>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <form className="flex flex-col sm:flex-row gap-3">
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
      {promoCodes.length === 0 ? (
        <Card>
          <EmptyState
            title="Aucun code promotionnel"
            description="Créez un nouveau code promotionnel pour proposer des réductions."
            action={
              <Link
                href="/admin/promotions/new"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-brand-yellow text-black text-sm font-semibold"
              >
                <Plus className="w-4 h-4" /> Créer un code
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {promoCodes.map((promo) => {
            const now = new Date();
            const isExpired = now > promo.validUntil;
            const isMaxed = promo.maxUsage !== null && promo.usageCount >= promo.maxUsage;
            const isActive = promo.active && !isExpired && !isMaxed;
            return (
              <Card key={promo.id} hover>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-3">
                    <code className="text-lg font-mono font-bold text-brand-yellow tracking-wider">
                      {promo.code}
                    </code>
                    <Badge variant={isActive ? "success" : isExpired ? "danger" : "warning"}>
                      {isActive ? "Actif" : isExpired ? "Expiré" : isMaxed ? "Épuisé" : "Inactif"}
                    </Badge>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-brand-text-muted">Réduction</span>
                      <span className="text-white font-medium">
                        {promo.discountType === "PERCENTAGE"
                          ? `${Number(promo.discountValue)}%`
                          : `${Number(promo.discountValue).toFixed(2)}€`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-brand-text-muted">Utilisations</span>
                      <span className="text-white">
                        {promo.usageCount}
                        {promo.maxUsage ? ` / ${promo.maxUsage}` : ""}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-brand-text-muted">Valide du</span>
                      <span className="text-white">
                        {new Date(promo.validFrom).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-brand-text-muted">Valide jusqu&apos;au</span>
                      <span className="text-white">
                        {new Date(promo.validUntil).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-4 border-t border-brand-border">
                    <UiverseEditLink href={`/admin/promotions/${promo.id}`} />
                    <form action={archiveCatalogItem.bind(null, "promotion", promo.id)}>
                      <ConfirmSubmitButton
                        confirmation="Supprimer ce code promotionnel ?"
                        className="h-8 px-3 rounded-lg border border-red-500/30 text-xs font-medium text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                      </ConfirmSubmitButton>
                    </form>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </PageTransition>
  );
}
