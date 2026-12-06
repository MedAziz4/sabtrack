import { prisma } from "@/lib/db";
import { PageTransition } from "@/components/shared/animations";
import { Card, CardContent } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/primitives";
import { UiverseDownloadLink } from "@/components/ui/uiverse-download-link";
import Link from "next/link";
import { refundPayment, markWhatsAppRequestProcessing, confirmWhatsAppPayment, rejectWhatsAppRequest } from "@/app/admin/actions";

export const metadata = { title: "Paiements | SubTrack Admin" };

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const statusFilter = params.status || "";
  const dateFrom = params.from ? new Date(params.from) : null;
  const dateTo = params.to ? new Date(params.to + "T23:59:59") : null;

  const where: Record<string, unknown> = {};
  if (statusFilter) where.status = statusFilter;
  if (dateFrom || dateTo) {
    where.createdAt = {} as Record<string, Date>;
    if (dateFrom) (where.createdAt as Record<string, Date>).gte = dateFrom;
    if (dateTo) (where.createdAt as Record<string, Date>).lte = dateTo;
  }

  const [payments, totalPaid] = await Promise.all([
    prisma.payment.findMany({
      where,
      include: {
        subscription: {
          include: {
            user: { select: { name: true, email: true } },
            plan: { include: { service: { select: { name: true } } } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payment.aggregate({
      where: { ...where, status: "PAID", currency: "EUR" },
      _sum: { amount: true },
    }),
  ]);

  const totalRevenue = Number(totalPaid._sum.amount || 0);

  return (
    <PageTransition>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-white mb-1">Paiements</h1>
          <p className="text-sm text-brand-text-muted">
            {payments.length} paiement{payments.length !== 1 ? "s" : ""} · Total encaissé en EUR: <span className="text-brand-green font-semibold">{totalRevenue.toFixed(2)}€</span>
          </p>
        </div>
        <UiverseDownloadLink href={`/api/admin/payments/export?${new URLSearchParams(Object.entries(params).filter((entry): entry is [string, string] => typeof entry[1] === "string")).toString()}`}>Exporter CSV</UiverseDownloadLink>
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
              <option value="PENDING">En attente</option>
              <option value="PROCESSING">En cours</option>
              <option value="PAID">Payé</option>
              <option value="FAILED">Échoué</option>
              <option value="REFUNDED">Remboursé</option>
            </select>
            <input
              type="date"
              name="from"
              defaultValue={params.from || ""}
              className="h-10 rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none"
            />
            <input
              type="date"
              name="to"
              defaultValue={params.to || ""}
              className="h-10 rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none"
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
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-right">Montant</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Code promo</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Méthode</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-center">Statut</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-16 text-center">
                      <p className="text-lg font-semibold text-white mb-1">Aucun paiement trouvé</p>
                      <p className="text-sm text-brand-text-muted">Ajustez vos filtres pour voir plus de résultats.</p>
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-brand-border/20 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-brand-text-muted">{payment.id.slice(0, 8)}</td>
                      <td className="px-6 py-4">
                        <Link
                          href={`/admin/clients/${payment.subscription.userId}`}
                          className="text-white hover:text-brand-yellow transition-colors"
                        >
                          {payment.subscription.user.name || payment.subscription.user.email}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-brand-text-muted">
                        {payment.subscription.plan.service.name}
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-white">
                        {Number(payment.amount).toFixed(2)} {payment.currency}
                        {Number(payment.discountAmount) > 0 && <p className="text-xs font-normal text-brand-green">−{Number(payment.discountAmount).toFixed(2)} remise</p>}
                      </td>
                      <td className="px-6 py-4 text-brand-text-muted">{payment.promoCode || "—"}</td>
                      <td className="px-6 py-4 text-brand-text-muted capitalize">{payment.method}</td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant={
                          payment.status === "PAID" ? "success" :
                          payment.status === "FAILED" ? "danger" :
                          payment.status === "REFUNDED" ? "warning" : "default"
                        }>
                          {payment.status === "PENDING" ? "En attente" : payment.status === "PROCESSING" ? "En cours" : payment.status === "PAID" ? "Confirmé" : payment.status === "FAILED" ? "Refusé" : "Remboursé"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-brand-text-muted">
                        {new Date(payment.createdAt).toLocaleDateString("fr-FR")}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {payment.method === "whatsapp" && (payment.status === "PENDING" || payment.status === "PROCESSING") ? <div className="flex flex-wrap items-center justify-center gap-2">
                          {payment.status === "PENDING" && <form action={markWhatsAppRequestProcessing.bind(null, payment.id)}><button className="text-xs text-brand-yellow hover:underline">En cours</button></form>}
                          <form action={confirmWhatsAppPayment.bind(null, payment.id)}><button className="text-xs text-brand-green hover:underline">Confirmer</button></form>
                          <form action={rejectWhatsAppRequest.bind(null, payment.id)}><button className="text-xs text-red-400 hover:underline">Refuser</button></form>
                        </div> : payment.status === "PAID" && <div className="uiverse-payment-actions"><UiverseDownloadLink href={`/api/admin/payments/${payment.id}`} className="uiverse-payment-action" title="Télécharger le reçu" aria-label="Télécharger le reçu">Reçu</UiverseDownloadLink>{payment.method === "demo" && <form className="m-0" action={refundPayment.bind(null, payment.id)}><button className="uiverse-payment-action uiverse-payment-refund">Rembourser (démo)</button></form>}</div>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  );
}
