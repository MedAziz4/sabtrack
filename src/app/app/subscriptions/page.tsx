import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { Suspense } from "react";
import {
  Card,
  CardContent,
  Skeleton,
  Button,
} from "@/components/ui/primitives";
import { PageTransition } from "@/components/shared/animations";
import { type SubscriptionStatus } from "@/types";
import { CalendarIcon } from "lucide-react";
import Link from "next/link";
import { getFilteredSubscriptions } from "./actions";
import SubscriptionsTableClient from "./SubscriptionsTableClient";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export async function generateMetadata() {
  return {
    title: "Mes abonnements — SubTrack",
  };
}

export default async function SubscriptionsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const params = await searchParams;
  const userPreferences = await prisma.user.findUnique({ where: { id: session.user.id }, select: { locale: true } });
  const locale = userPreferences?.locale ?? "fr";
  const allowedStatuses: Array<SubscriptionStatus | "ALL"> = ["ALL", "PENDING", "ACTIVE", "PAUSED", "CANCELLED", "EXPIRED"];
  const statusFilter = allowedStatuses.includes(params.status as SubscriptionStatus | "ALL")
    ? (params.status as SubscriptionStatus | "ALL")
    : "ALL";
  const requestedPage = Number(params.page);
  const currentPage = Number.isInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, 10000) : 1;

  let subscriptions: Array<{ id: string; status: SubscriptionStatus; cycle: string; currency: string; price: number; nextRenewalDate: Date; startDate: Date; plan: { name: string; service: { name: string; logo: string } } }> = [];
  let total = 0;
  let totalPages = 1;
  let error: string | null = null;

  try {
    const result = await getFilteredSubscriptions(session.user.id, {
      status: statusFilter,
      page: currentPage,
    });
    subscriptions = result.subscriptions.map((subscription) => ({ ...subscription, price: Number(subscription.price) }));
    total = result.total;
    totalPages = result.totalPages;
  } catch {
    error = "Impossible de charger les abonnements. Veuillez réessayer.";
  }

  const statuses: { value: string; label: string }[] = [
    { value: "ALL", label: "Tous" },
    { value: "PENDING", label: "En attente" },
    { value: "ACTIVE", label: "Actifs" },
    { value: "PAUSED", label: "En pause" },
    { value: "CANCELLED", label: "Annulés" },
    { value: "EXPIRED", label: "Expirés" },
  ];

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold text-white">
              Mes abonnements
            </h1>
            <p className="text-sm text-brand-text-muted mt-1">
              Gérez et suivez tous vos abonnements en un seul endroit.
            </p>
          </div>
          <Button variant="brand" size="sm" asChild>
            <Link href="/app/dashboard">← Dashboard</Link>
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 flex-wrap">
              <CalendarIcon className="w-4 h-4 text-brand-text-muted shrink-0" />
              {statuses.map((s) => {
                const href =
                  s.value === "ALL"
                    ? "/app/subscriptions"
                    : `/app/subscriptions?status=${s.value}`;
                const isActive = statusFilter === s.value;
                return (
                  <Link
                    key={s.value}
                    href={href}
                    className={`
                      px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150
                      ${
                        isActive
                          ? "bg-brand-green text-white"
                          : "bg-brand-border/50 text-brand-text-muted hover:text-white hover:bg-brand-border"
                      }
                    `}
                  >
                    {s.label}
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Error state */}
        {error && (
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-red-400 text-center">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Content */}
        {!error && (
          <Suspense
            fallback={
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                </CardContent>
              </Card>
            }
          >
            <SubscriptionsTableClient
              subscriptions={subscriptions}
              statusFilter={statusFilter}
              locale={locale}
            />
          </Suspense>
        )}

        {/* Pagination */}
        {!error && totalPages > 1 && (
          <div className="flex items-center justify-center gap-3">
            {currentPage > 1 && (
              <Link
                href={`/app/subscriptions?status=${statusFilter}&page=${currentPage - 1}`}
                className="px-4 py-2 rounded-lg bg-brand-border/50 text-sm text-white hover:bg-brand-border transition-colors"
              >
                ← Précédent
              </Link>
            )}
            <span className="text-xs text-brand-text-muted">
              Page {currentPage} / {totalPages} ({total} abonnement{total > 1 ? "s" : ""})
            </span>
            {currentPage < totalPages && (
              <Link
                href={`/app/subscriptions?status=${statusFilter}&page=${currentPage + 1}`}
                className="px-4 py-2 rounded-lg bg-brand-border/50 text-sm text-white hover:bg-brand-border transition-colors"
              >
                Suivant →
              </Link>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
