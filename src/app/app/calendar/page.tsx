import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { CalendarClient } from "./calendar-client";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/shared/animations";
import { Card, CardContent, EmptyState } from "@/components/ui/primitives";
import type { Prisma } from "@prisma/client";

export default async function CalendarPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  let subscriptions: Prisma.SubscriptionGetPayload<{ include: { plan: { include: { service: true } } } }>[] = [];
  let error: string | null = null;

  try {
    subscriptions = await prisma.subscription.findMany({
      where: { userId: session.user.id },
      include: { plan: { include: { service: true } } },
    });
  } catch {
    error = "Impossible de charger les abonnements.";
  }

  if (error) {
    return (
      <PageTransition>
        <Card>
          <CardContent className="p-8 text-center text-red-400">{error}</CardContent>
        </Card>
      </PageTransition>
    );
  }

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const renewalsByDay: Record<number, { subName: string; status: string; planPrice: number; currency: string }[]> = {};
  let renewalCount = 0;

  for (const sub of subscriptions) {
    const d = sub.nextRenewalDate;
    if (d.getFullYear() === year && d.getMonth() === month) {
      const day = d.getDate();
      if (!renewalsByDay[day]) renewalsByDay[day] = [];
      renewalsByDay[day].push({
        subName: sub.plan.service.name,
        status: sub.status,
        planPrice: Number(sub.plan.price),
        currency: sub.plan.currency,
      });
      renewalCount++;
    }
  }

  if (renewalCount === 0) {
    return (
      <PageTransition>
        <StaggerContainer>
          <StaggerItem>
            <div className="mb-6">
              <h1 className="text-2xl font-bold font-display text-white">Calendrier des échéances</h1>
              <p className="text-sm text-brand-text-muted mt-1">
                Visualisez vos prochains renouvellements d&apos;abonnements
              </p>
            </div>
          </StaggerItem>
          <StaggerItem>
            <EmptyState
              title="Aucune échéance"
              description="Aucun renouvellement n&apos;est prévu ce mois-ci."
            />
          </StaggerItem>
        </StaggerContainer>
      </PageTransition>
    );
  }

  return (
    <CalendarClient
      renewalsByDay={renewalsByDay}
      year={year}
      month={month}
    />
  );
}
