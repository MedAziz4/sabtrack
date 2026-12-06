import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Badge,
  Separator,
  EmptyState,
  Button,
} from "@/components/ui/primitives";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/shared/animations";
import { SUBSCRIPTION_STATUS_LABELS } from "@/types";
import {
  CreditCard,
  RefreshCw,
  Pause,
  XCircle,
  ExternalLink,
} from "lucide-react";
import { UiverseBackLink } from "@/components/ui/uiverse-back-link";
import {
  pauseSubscription,
  resumeSubscription,
  cancelSubscription,
  renewNow,
  changeSubscriptionPlan,
  getSubscriptionDetail,
} from "../actions";
import { formatPrice, formatDate, getFirstLetter } from "@/lib/utils";
import prisma from "@/lib/db";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return {
    title: `Abonnement #${id.slice(0, 8)} — SubTrack`,
  };
}

export default async function SubscriptionDetailPage({ params }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userPreferences = await prisma.user.findUnique({ where: { id: session.user.id }, select: { locale: true } });
  const locale = userPreferences?.locale ?? "fr";

  const { id } = await params;

  let data: Awaited<ReturnType<typeof getSubscriptionDetail>> | null = null;
  let error: string | null = null;

  try {
    data = await getSubscriptionDetail(id, session.user.id);
  } catch {
    error = "Impossible de charger les détails de l'abonnement.";
  }

  if (error) return <PageTransition><Card><CardContent className="p-8 text-center text-red-400">{error}</CardContent></Card></PageTransition>;
  if (!data) notFound();

  const { subscription, payments, servicePlans } = data;
  const sub = subscription;
  const statusInfo = SUBSCRIPTION_STATUS_LABELS[sub.status];
  const badgeVariant =
    statusInfo.color.includes("green")
      ? ("success" as const)
      : statusInfo.color.includes("yellow")
        ? ("warning" as const)
        : statusInfo.color.includes("red")
          ? ("danger" as const)
          : ("default" as const);
  const service = sub.plan.service;
  const logoChar = getFirstLetter(service.name);

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back link */}
        <UiverseBackLink href="/app/subscriptions">Retour aux abonnements</UiverseBackLink>

        {/* Main info */}
        <StaggerContainer>
          <StaggerItem>
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row gap-6">
                  {/* Service logo */}
                  <div
                    className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold shrink-0"
                    style={{
                      backgroundColor: `${service.logo || "#1DB954"}20`,
                      color: service.logo || "#1DB954",
                    }}
                  >
                    {logoChar}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-xl font-display font-bold text-white">
                        {service.name}
                      </h1>
                      <Badge variant={badgeVariant}>{statusInfo.label}</Badge>
                    </div>
                    <p className="text-sm text-brand-text-muted mt-1">
                      Plan: {sub.plan.name}
                    </p>
                    {service.websiteUrl && (
                      <a
                        href={service.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-brand-green hover:text-brand-green-light mt-1 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        {service.websiteUrl}
                      </a>
                    )}

                    <Separator className="my-4" />

                    {/* Stats grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs text-brand-text-muted">Prix</p>
                        <p className="text-base font-semibold text-white">
                          {formatPrice(Number(sub.price), sub.currency)}
                        </p>
                        <p className="text-xs text-brand-text-muted">
                          /{sub.cycle === "MONTHLY" ? "mois" : sub.cycle === "YEARLY" ? "an" : sub.cycle === "WEEKLY" ? "sem." : "trim."}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-brand-text-muted">Début</p>
                        <p className="text-sm font-medium text-white">
                          {formatDate(sub.startDate, undefined, locale)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-brand-text-muted">Prochain renouvellement</p>
                        <p className="text-sm font-medium text-white">
                          {formatDate(sub.nextRenewalDate, undefined, locale)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-brand-text-muted">Cycle</p>
                        <p className="text-sm font-medium text-white">
                          {sub.cycle === "MONTHLY"
                            ? "Mensuel"
                            : sub.cycle === "YEARLY"
                              ? "Annuel"
                              : sub.cycle === "WEEKLY"
                                ? "Hebdomadaire"
                                : "Trimestriel"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>

          {/* Actions */}
          <StaggerItem>
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  {sub.status === "ACTIVE" && (
                    <form action={pauseSubscription.bind(null, sub.id)}>
                      <Button
                        type="submit"
                        variant="outline"
                        className="border-brand-yellow/50 text-brand-yellow hover:bg-brand-yellow/10"
                      >
                        <Pause className="w-4 h-4 mr-2" />
                        Mettre en pause
                      </Button>
                    </form>
                  )}
                  {sub.status === "PAUSED" && (
                    <form action={resumeSubscription.bind(null, sub.id)}>
                      <Button
                        type="submit"
                        variant="outline"
                        className="border-brand-green/50 text-brand-green hover:bg-brand-green/10"
                      >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Reprendre
                      </Button>
                    </form>
                  )}
                  {["ACTIVE", "PAUSED"].includes(sub.status) && (
                    <form action={cancelSubscription.bind(null, sub.id)}>
                      <Button
                        type="submit"
                        variant="outline"
                        className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Annuler
                      </Button>
                    </form>
                  )}
                  {(sub.status === "ACTIVE" || sub.status === "EXPIRED") && (
                    <form action={renewNow.bind(null, sub.id)}>
                      <Button type="submit" variant="brand">
                        <RefreshCw className="w-4 h-4 mr-2" />
                        {sub.status === "EXPIRED" ? "Réactiver via WhatsApp" : "Demander un renouvellement WhatsApp"}
                      </Button>
                    </form>
                  )}
                </div>
                {sub.status === "ACTIVE" && servicePlans.some((plan) => plan.id !== sub.planId) && <div className="mt-5 border-t border-brand-border pt-5"><h3 className="mb-3 text-sm font-semibold text-white">Changer de forfait</h3><div className="grid gap-2 sm:grid-cols-2">{servicePlans.filter((plan) => plan.id !== sub.planId).map((plan) => <form key={plan.id} action={changeSubscriptionPlan.bind(null, sub.id)} className="flex items-center justify-between gap-3 rounded-lg border border-brand-border p-3"><input type="hidden" name="planId" value={plan.id}/><span className="text-sm text-white">{plan.name}<span className="ml-2 text-xs text-brand-text-muted">{formatPrice(Number(plan.price), plan.currency)} / {plan.cycle.toLowerCase()}</span></span><Button type="submit" size="sm" variant="outline">Choisir</Button></form>)}</div><p className="mt-2 text-xs text-brand-text-muted">Le nouveau tarif sera confirmé avec l’administrateur avant le prochain paiement.</p></div>}
              </CardContent>
            </Card>
          </StaggerItem>

          {/* Plan features */}
          {sub.plan.features && sub.plan.features.length > 0 && (
            <StaggerItem>
              <Card>
                <CardHeader>
                  <CardTitle>Fonctionnalités du plan</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {sub.plan.features.map((feature, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2 text-sm text-brand-text"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-green shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </StaggerItem>
          )}

          {/* Payment history */}
          <StaggerItem>
            <Card>
              <CardHeader>
                <CardTitle>Historique des paiements</CardTitle>
                <CardDescription>
                  Derniers {payments.length} paiement{payments.length > 1 ? "s" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {payments.length === 0 ? (
                  <EmptyState
                    icon={<CreditCard className="w-10 h-10" />}
                    title="Aucun paiement"
                    description="L'historique des paiements apparaîtra ici."
                  />
                ) : (
                  <div className="space-y-3">
                    {payments.map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-brand-border/20 border border-brand-border/50"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-brand-green/10 flex items-center justify-center">
                            <CreditCard className="w-4 h-4 text-brand-green" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white">
                              {formatPrice(Number(payment.amount), payment.currency)}
                            </p>
                            <p className="text-xs text-brand-text-muted">
                              {payment.method} ·{" "}
                              {payment.paidAt
                                ? formatDate(payment.paidAt, undefined, locale)
                                : formatDate(payment.createdAt, undefined, locale)}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={
                            payment.status === "PAID"
                              ? "success"
                              : payment.status === "FAILED"
                                ? "danger"
                                : payment.status === "PENDING"
                                  ? "warning"
                                  : "default"
                          }
                        >
                          {payment.status === "PAID"
                            ? "Payé"
                            : payment.status === "FAILED"
                              ? "Échoué"
                              : payment.status === "PENDING"
                                ? "En attente"
                                : payment.status === "REFUNDED"
                                  ? "Remboursé"
                                  : payment.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </StaggerItem>
        </StaggerContainer>
      </div>
    </PageTransition>
  );
}
