import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/animations";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  EmptyState,
} from "@/components/ui/primitives";
import type { Prisma } from "@prisma/client";
import { getDateLocale } from "@/lib/utils";
import { UiverseDownloadLink } from "@/components/ui/uiverse-download-link";

function formatCurrency(amount: number, currency: string, locale: string) {
  return new Intl.NumberFormat(getDateLocale(locale), { style: "currency", currency: currency || "EUR" }).format(
    amount
  );
}

const PAYMENT_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  PENDING: { label: "En attente", color: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30" },
  PAID: { label: "Payé", color: "bg-brand-green/20 text-brand-green-light border border-brand-green/30" },
  FAILED: { label: "Échoué", color: "bg-red-500/20 text-red-400 border border-red-500/30" },
  REFUNDED: { label: "Remboursé", color: "bg-blue-500/20 text-blue-400 border border-blue-500/30" },
};

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function InvoicesPage({ searchParams }: PageProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userPreferences = await prisma.user.findUnique({ where: { id: session.user.id }, select: { locale: true } });
  const locale = userPreferences?.locale ?? "fr";

  const params = await searchParams;
  const page = Math.max(1, Number(params.page || "1"));
  const perPage = 10;
  const skip = (page - 1) * perPage;

  let invoices: Prisma.InvoiceGetPayload<{ include: { payment: true; subscription: { include: { plan: { include: { service: true } } } } } }>[] = [];
  let total = 0;
  let error: string | null = null;

  try {
    const [results, count] = await prisma.$transaction([
      prisma.invoice.findMany({
        where: {
          subscription: { userId: session.user.id },
        },
        include: {
          payment: true,
          subscription: {
            include: {
              plan: { include: { service: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: perPage,
      }),
      prisma.invoice.count({
        where: { subscription: { userId: session.user.id } },
      }),
    ]);
    invoices = results;
    total = count;
  } catch {
    error = "Impossible de charger les factures.";
  }

  const totalPages = Math.ceil(total / perPage);

  return (
    <PageTransition>
      <StaggerContainer>
        <StaggerItem>
          <div className="mb-6">
            <h1 className="text-2xl font-bold font-display text-white">Factures</h1>
            <p className="text-sm text-brand-text-muted mt-1">
              Consultez et téléchargez vos factures
            </p>
          </div>
        </StaggerItem>

        <StaggerItem>
          <Card>
            <CardHeader>
              <CardTitle>Historique des factures</CardTitle>
              <CardDescription>{total} facture{total !== 1 ? "s" : ""} au total</CardDescription>
            </CardHeader>
            <CardContent>
              {error ? (
                <div className="text-center text-red-400 py-8">{error}</div>
              ) : invoices.length === 0 ? (
                <EmptyState
                  title="Aucune facture"
                  description="Vous n&apos;avez pas encore de factures."
                />
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-brand-border text-left text-brand-text-muted">
                          <th className="pb-3 font-medium">#</th>
                          <th className="pb-3 font-medium">Date</th>
                          <th className="pb-3 font-medium">Service</th>
                          <th className="pb-3 font-medium">Montant</th>
                          <th className="pb-3 font-medium">Statut paiement</th>
                          <th className="pb-3 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoices.map((invoice) => {
                          const paymentStatus = PAYMENT_STATUS_LABELS[invoice.payment.status] || {
                            label: invoice.payment.status,
                            color: "bg-brand-border text-brand-text-muted",
                          };
                          return (
                            <tr
                              key={invoice.id}
                              className="border-b border-brand-border/50 hover:bg-brand-border/20 transition-colors"
                            >
                              <td className="py-4 text-brand-text-muted font-mono text-xs">
                                {invoice.id.slice(0, 8)}
                              </td>
                              <td className="py-4 text-white">
                                {invoice.createdAt.toLocaleDateString(getDateLocale(locale), {
                                  day: "numeric",
                                  month: "long",
                                  year: "numeric",
                                })}
                              </td>
                              <td className="py-4 text-white">
                                {invoice.subscription.plan.service.name}
                              </td>
                              <td className="py-4 text-white font-medium">
                                {formatCurrency(Number(invoice.amount), invoice.currency, locale)}
                              </td>
                              <td className="py-4">
                                <span
                                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${paymentStatus.color}`}
                                >
                                  {paymentStatus.label}
                                </span>
                              </td>
                              <td className="py-4 text-right">
                                <UiverseDownloadLink
                                  href={`/api/app/invoices/${invoice.id}`}
                                  className="text-xs font-medium"
                                >
                                  Télécharger
                                </UiverseDownloadLink>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between pt-4">
                      <span className="text-xs text-brand-text-muted">
                        Page {page} sur {totalPages}
                      </span>
                      <div className="flex gap-2">
                        {page > 1 && (
                          <a
                            href={`/app/invoices?page=${page - 1}`}
                            className="px-3 py-1.5 rounded-lg border border-brand-border text-sm text-white hover:bg-brand-border/30 transition-colors"
                          >
                            Précédent
                          </a>
                        )}
                        {page < totalPages && (
                          <a
                            href={`/app/invoices?page=${page + 1}`}
                            className="px-3 py-1.5 rounded-lg border border-brand-border text-sm text-white hover:bg-brand-border/30 transition-colors"
                          >
                            Suivant
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </StaggerItem>
      </StaggerContainer>
    </PageTransition>
  );
}
