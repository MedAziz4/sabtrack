import { prisma } from "@/lib/db";
import { PageTransition } from "@/components/shared/animations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/primitives";
import { SUBSCRIPTION_STATUS_LABELS } from "@/types";
import { notFound } from "next/navigation";
import { activateWhatsAppSubscription, setClientStatus } from "@/app/admin/actions";
import Image from "next/image";
import {
  Mail, Phone, Calendar, CreditCard, RefreshCw,
  CheckCircle, PauseCircle,
} from "lucide-react";
import { UiverseBackLink } from "@/components/ui/uiverse-back-link";

export const metadata = { title: "Détail Client | SubTrack Admin" };

const USER_STATUS_BADGE: Record<string, { variant: "default" | "success" | "danger" | "warning" }> = {
  ACTIVE: { variant: "success" },
  SUSPENDED: { variant: "warning" },
  DELETED: { variant: "danger" },
};

export default async function AdminClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [user, subscriptions, payments, availablePlans] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        locale: true,
        currency: true,
        status: true,
        image: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.subscription.findMany({
      where: { userId: id },
      include: { plan: { include: { service: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payment.findMany({
      where: { subscription: { userId: id } },
      include: { subscription: { include: { plan: { include: { service: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.plan.findMany({ where: { active: true, service: { active: true } }, include: { service: { select: { name: true } } }, orderBy: [{ service: { name: "asc" } }, { price: "asc" }] }),
  ]);

  if (!user) notFound();

  const totalSpentByCurrency = payments.filter((p) => p.status === "PAID").reduce<Record<string, number>>((totals, payment) => {
    totals[payment.currency] = (totals[payment.currency] ?? 0) + Number(payment.amount);
    return totals;
  }, {});

  return (
    <PageTransition>
      <div className="mb-6">
        <div className="mb-4"><UiverseBackLink href="/admin/clients">Retour aux clients</UiverseBackLink></div>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            {user.image ? (
              <Image src={user.image} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover" />
            ) : (
              <div className="w-14 h-14 rounded-full bg-brand-yellow/20 flex items-center justify-center text-xl font-bold text-brand-yellow">
                (user.name || user.email).charAt(0).toUpperCase()
              </div>
            )}
            <div>
              <h1 className="text-2xl font-display font-bold text-white">{user.name || "Sans nom"}</h1>
              <p className="text-sm text-brand-text-muted">{user.email}</p>
            </div>
          </div>
          <Badge variant={USER_STATUS_BADGE[user.status]?.variant || "default"}>{user.status}</Badge>
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-brand-text-muted mb-1">Total dépensé</p>
            <p className="text-lg font-bold text-white">{Object.entries(totalSpentByCurrency).map(([currency, amount]) => `${amount.toFixed(2)} ${currency}`).join(" · ") || "0,00 EUR"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-brand-text-muted mb-1">Abonnements actifs</p>
            <p className="text-lg font-bold text-white">
              {subscriptions.filter((s) => s.status === "ACTIVE").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-brand-text-muted mb-1">Devise</p>
            <p className="text-lg font-bold text-white">{user.currency}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-brand-text-muted mb-1">Langue</p>
            <p className="text-lg font-bold text-white">{user.locale.toUpperCase()}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile details */}
        <Card>
          <CardHeader><CardTitle>Informations</CardTitle></CardHeader>
          <CardContent>
            <dl className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-brand-text-muted mt-0.5" />
                <div>
                  <dt className="text-xs text-brand-text-muted">Email</dt>
                  <dd className="text-sm text-white">{user.email}</dd>
                </div>
              </div>
              {user.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-brand-text-muted mt-0.5" />
                  <div>
                    <dt className="text-xs text-brand-text-muted">Téléphone</dt>
                    <dd className="text-sm text-white">{user.phone}</dd>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-brand-text-muted mt-0.5" />
                <div>
                  <dt className="text-xs text-brand-text-muted">Inscrit le</dt>
                  <dd className="text-sm text-white">
                    {new Date(user.createdAt).toLocaleDateString("fr-FR", { dateStyle: "long" })}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <RefreshCw className="w-4 h-4 text-brand-text-muted mt-0.5" />
                <div>
                  <dt className="text-xs text-brand-text-muted">Dernière mise à jour</dt>
                  <dd className="text-sm text-white">
                    {new Date(user.updatedAt).toLocaleDateString("fr-FR", { dateStyle: "long" })}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-brand-text-muted mt-0.5" />
                <div>
                  <dt className="text-xs text-brand-text-muted">Email vérifié</dt>
                  <dd className="text-sm text-white">
                    {user.emailVerified
                      ? new Date(user.emailVerified).toLocaleDateString("fr-FR")
                      : "Non vérifié"}
                  </dd>
                </div>
              </div>
            </dl>

            {/* Actions */}
            {user.status === "ACTIVE" ? (
              <form action={setClientStatus.bind(null, user.id)} className="mt-6">
                <input type="hidden" name="status" value="SUSPENDED" />
                <button
                  type="submit"
                  className="w-full h-10 rounded-lg border border-red-500/30 text-red-400 text-sm font-medium hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2"
                >
                  <PauseCircle className="w-4 h-4" /> Suspendre le compte
                </button>
              </form>
            ) : (
              <form action={setClientStatus.bind(null, user.id)} className="mt-6">
                <input type="hidden" name="status" value="ACTIVE" />
                <button
                  type="submit"
                  className="w-full h-10 rounded-lg bg-brand-green text-black text-sm font-medium hover:bg-brand-green/90 transition-colors flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" /> Réactiver le compte
                </button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Subscriptions */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Abonnements ({subscriptions.length})</CardTitle></CardHeader>
          <CardContent>
            {subscriptions.length === 0 ? (
              <p className="text-sm text-brand-text-muted text-center py-8">Aucun abonnement.</p>
            ) : (
              <div className="space-y-3">
                {subscriptions.map((sub) => {
                  const statusInfo = SUBSCRIPTION_STATUS_LABELS[sub.status];
                  return (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-brand-border bg-brand-border/10"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {sub.plan.service.name} — {sub.plan.name}
                        </p>
                        <p className="text-xs text-brand-text-muted mt-0.5">
                          {Number(sub.price).toFixed(2)} {sub.currency} / {sub.cycle.toLowerCase()}
                        </p>
                        <p className="text-xs text-brand-text-muted">
                          Début: {new Date(sub.startDate).toLocaleDateString("fr-FR")}
                        </p>
                      </div>
                      <Badge variant={statusInfo?.color.includes("green") ? "success" : statusInfo?.color.includes("red") ? "danger" : statusInfo?.color.includes("yellow") ? "warning" : "default"}>
                        {statusInfo?.label || sub.status}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {user.status === "ACTIVE" && availablePlans.length > 0 && <Card className="mt-6"><CardHeader><CardTitle>Activer après paiement WhatsApp</CardTitle></CardHeader><CardContent><p className="mb-4 text-sm text-brand-text-muted">Après avoir confirmé la réception du paiement avec le client, choisissez le forfait et indiquez le montant convenu. Une facture sera créée et l’accès apparaîtra dans son espace.</p><form action={activateWhatsAppSubscription.bind(null, user.id)} className="grid gap-3 sm:grid-cols-[1fr_180px_auto]"><label className="text-sm text-white">Forfait<select name="planId" required className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3 text-sm text-white">{availablePlans.map((plan) => <option key={plan.id} value={plan.id}>{plan.service.name} — {plan.name} ({Number(plan.price).toFixed(2)} {plan.currency} / {plan.cycle.toLowerCase()})</option>)}</select></label><label className="text-sm text-white">Montant reçu<input name="amount" type="number" min="0.01" max="99999999" step="0.01" required className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3 text-sm text-white"/></label><button className="self-end rounded-lg bg-brand-yellow px-4 py-2.5 text-sm font-semibold text-black">Activer</button></form></CardContent></Card>}

      {/* Payments */}
      <Card className="mt-6">
        <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="w-5 h-5" /> Historique des paiements</CardTitle></CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-sm text-brand-text-muted text-center py-8">Aucun paiement enregistré.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border">
                    <th className="px-4 py-3 text-xs font-semibold text-brand-text-muted uppercase">ID</th>
                    <th className="px-4 py-3 text-xs font-semibold text-brand-text-muted uppercase">Service</th>
                    <th className="px-4 py-3 text-xs font-semibold text-brand-text-muted uppercase text-right">Montant</th>
                    <th className="px-4 py-3 text-xs font-semibold text-brand-text-muted uppercase">Statut</th>
                    <th className="px-4 py-3 text-xs font-semibold text-brand-text-muted uppercase">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-brand-border/10 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-brand-text-muted">{payment.id.slice(0, 8)}</td>
                      <td className="px-4 py-3 text-white">{payment.subscription.plan.service.name}</td>
                      <td className="px-4 py-3 text-right font-medium text-white">
                        {Number(payment.amount).toFixed(2)} {payment.currency}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={payment.status === "PAID" ? "success" : payment.status === "FAILED" ? "danger" : payment.status === "REFUNDED" ? "warning" : "default"}>
                          {payment.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-brand-text-muted">
                        {new Date(payment.createdAt).toLocaleDateString("fr-FR")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
