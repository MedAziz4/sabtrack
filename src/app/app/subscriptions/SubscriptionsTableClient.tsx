"use client";

import * as React from "react";
import { Card, CardContent, Badge, EmptyState, Button, Input } from "@/components/ui/primitives";
import { StaggerContainer, StaggerItem } from "@/components/shared/animations";
import { SUBSCRIPTION_STATUS_LABELS, type SubscriptionStatus } from "@/types";
import {
  CalendarIcon,
  MoreVertical,
  Pause,
  XCircle,
  RefreshCw,
  Search,
} from "lucide-react";
import Link from "next/link";
import { formatPrice, formatDate, getFirstLetter } from "@/lib/utils";
import { pauseSubscription, cancelSubscription } from "./actions";

interface SubscriptionItem {
  id: string;
  status: SubscriptionStatus;
  cycle: string;
  currency: string;
  price: number;
  nextRenewalDate: Date;
  startDate: Date;
  plan: {
    name: string;
    service: { name: string; logo?: string };
  };
}

interface SubscriptionsTableClientProps {
  subscriptions: SubscriptionItem[];
  statusFilter: string;
  locale: string;
}

export default function SubscriptionsTableClient({
  subscriptions,
  statusFilter,
  locale,
}: SubscriptionsTableClientProps) {
  const [search, setSearch] = React.useState("");

  const filtered = subscriptions.filter((sub) =>
    sub.plan.service.name.toLowerCase().includes(search.toLowerCase())
  );

  if (filtered.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<CalendarIcon className="w-12 h-12" />}
          title="Aucun abonnement"
          description={
            statusFilter === "ALL"
              ? "Vous n'avez pas encore d'abonnements."
              : "Aucun abonnement avec le statut sélectionné."
          }
          action={
            <Button variant="brand" size="sm" asChild>
              <Link href="/app/dashboard">Voir le dashboard</Link>
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <StaggerContainer>
      <div className="space-y-3">
        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-muted" />
          <Input
            type="text"
            placeholder="Rechercher un service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {filtered.map((sub) => {
          const statusInfo =
            SUBSCRIPTION_STATUS_LABELS[sub.status] || SUBSCRIPTION_STATUS_LABELS.ACTIVE;
          const service = sub.plan.service;
          const logoChar = getFirstLetter(service.name);
          const daysLeft = Math.ceil(
            (new Date(sub.nextRenewalDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
          );
          const isRenewingSoon =
            sub.status === "ACTIVE" && daysLeft <= 7 && daysLeft >= 0;
          const badgeVariant =
            statusInfo.color.includes("green")
              ? ("success" as const)
              : statusInfo.color.includes("yellow")
                ? ("warning" as const)
                : statusInfo.color.includes("red")
                  ? ("danger" as const)
                  : ("default" as const);

          return (
            <StaggerItem key={sub.id}>
              <Card hover className="group">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Logo */}
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold shrink-0"
                      style={{
                        backgroundColor: `${service.logo || "#1DB954"}20`,
                        color: service.logo || "#1DB954",
                      }}
                    >
                      {logoChar}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-white truncate">
                          {service.name}
                        </h3>
                        <Badge variant={badgeVariant}>{statusInfo.label}</Badge>
                        {isRenewingSoon && (
                          <Badge variant="warning" className="text-[10px]">
                            Dans {daysLeft}j
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-brand-text-muted mt-0.5">
                        {sub.plan.name} ·{" "}
                        {sub.cycle === "MONTHLY"
                          ? "Mensuel"
                          : sub.cycle === "YEARLY"
                            ? "Annuel"
                            : sub.cycle === "WEEKLY"
                              ? "Hebdomadaire"
                              : "Trimestriel"}
                      </p>
                      <div className="flex items-center gap-1 mt-2 text-xs text-brand-text-muted">
                        <CalendarIcon className="w-3 h-3" />
                        <span>
                          Renouvellement: {formatDate(sub.nextRenewalDate, undefined, locale)}
                        </span>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                      <span className="text-lg font-bold font-display text-white">
                        {formatPrice(sub.price, sub.currency)}
                      </span>
                      <span className="text-xs text-brand-text-muted">
                        /{sub.cycle === "MONTHLY" ? "mois" : sub.cycle === "YEARLY" ? "an" : sub.cycle === "WEEKLY" ? "sem." : "trim."}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      {(sub.status === "ACTIVE" || sub.status === "PAUSED") && (
                        <form action={pauseSubscription.bind(null, sub.id)}>
                          <Button
                            type="submit"
                            variant="ghost"
                            size="icon"
                            title={sub.status === "ACTIVE" ? "Mettre en pause" : "Reprendre"}
                            className="text-brand-text-muted hover:text-brand-yellow"
                          >
                            {sub.status === "ACTIVE" ? (
                              <Pause className="w-4 h-4" />
                            ) : (
                              <RefreshCw className="w-4 h-4" />
                            )}
                          </Button>
                        </form>
                      )}
                      {["ACTIVE", "PAUSED"].includes(sub.status) && (
                        <form action={cancelSubscription.bind(null, sub.id)}>
                          <Button
                            type="submit"
                            variant="ghost"
                            size="icon"
                            title="Annuler"
                            className="text-brand-text-muted hover:text-red-400"
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </form>
                      )}
                      <Button variant="ghost" size="icon" asChild title="Détails">
                        <Link href={`/app/subscriptions/${sub.id}`}>
                          <MoreVertical className="w-4 h-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          );
        })}
      </div>
    </StaggerContainer>
  );
}
