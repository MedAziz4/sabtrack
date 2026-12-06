import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/shared/animations";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Separator, EmptyState, Badge } from "@/components/ui/primitives";
import { SupportTicketForm } from "./support-form";
import type { Prisma } from "@prisma/client";
import { getDateLocale } from "@/lib/utils";

const TICKET_STATUS: Record<string, { label: string; variant: "info" | "warning" | "success" | "default" }> = {
  OPEN: { label: "Ouvert", variant: "info" },
  IN_PROGRESS: { label: "En cours", variant: "warning" },
  RESOLVED: { label: "Résolu", variant: "success" },
  CLOSED: { label: "Fermé", variant: "default" },
};

const PRIORITY_LABELS: Record<string, { label: string; variant: "default" | "info" | "warning" | "danger" }> = {
  LOW: { label: "Basse", variant: "default" },
  MEDIUM: { label: "Moyenne", variant: "info" },
  HIGH: { label: "Haute", variant: "warning" },
  URGENT: { label: "Urgente", variant: "danger" },
};

export default async function SupportPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userPreferences = await prisma.user.findUnique({ where: { id: session.user.id }, select: { locale: true } });
  const locale = userPreferences?.locale ?? "fr";

  let tickets: Prisma.SupportTicketGetPayload<{ include: { messages: true; user: { select: { name: true; email: true } } } }>[] = [];
  let error: string | null = null;

  try {
    tickets = await prisma.supportTicket.findMany({
      where: { userId: session.user.id },
      include: {
        messages: { orderBy: { createdAt: "asc" } },
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    error = "Impossible de charger les tickets.";
  }

  return (
    <PageTransition>
      <StaggerContainer>
        <StaggerItem>
          <div className="mb-6">
            <h1 className="text-2xl font-bold font-display text-white">Support</h1>
            <p className="text-sm text-brand-text-muted mt-1">
              Besoin d&apos;aide ? Créez un ticket et notre équipe vous répondra.
            </p>
          </div>
        </StaggerItem>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <StaggerItem>
              <Card>
                <CardHeader>
                  <CardTitle>Nouveau ticket</CardTitle>
                  <CardDescription>Décrivez votre problème et nous vous répondrons rapidement.</CardDescription>
                </CardHeader>
                <CardContent>
                  <SupportTicketForm />
                </CardContent>
              </Card>
            </StaggerItem>
          </div>

          <div className="lg:col-span-2">
            <StaggerItem>
              <Card>
                <CardHeader>
                  <CardTitle>Mes tickets</CardTitle>
                  <CardDescription>
                    {tickets.length} ticket{tickets.length !== 1 ? "s" : ""}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {error ? (
                    <div className="text-center text-red-400 py-8">{error}</div>
                  ) : tickets.length === 0 ? (
                    <EmptyState
                      title="Aucun ticket"
                      description="Vous n&apos;avez pas encore créé de ticket de support."
                    />
                  ) : (
                    <div className="space-y-3">
                      {tickets.map((ticket) => {
                        const statusInfo = TICKET_STATUS[ticket.status] || { label: ticket.status, variant: "default" as const };
                        const priorityInfo = PRIORITY_LABELS[ticket.priority] || { label: ticket.priority, variant: "default" as const };
                        return (
                          <div
                            key={ticket.id}
                            className="rounded-xl border border-brand-border/50 p-4 hover:border-brand-green/30 hover:bg-brand-border/10 transition-all"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1 min-w-0">
                                <h3 className="text-sm font-semibold text-white truncate">{ticket.subject}</h3>
                                <p className="text-xs text-brand-text-muted mt-0.5">
                                  {ticket.createdAt.toLocaleDateString(getDateLocale(locale), {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                  })}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 ml-3 shrink-0">
                                <Badge variant={priorityInfo.variant}>{priorityInfo.label}</Badge>
                                <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                              </div>
                            </div>
                            <Separator className="my-3" />
                            <div className="space-y-3">
                              {ticket.messages.map((message) => (
                                <div key={message.id} className="rounded-lg bg-brand-black/60 p-3">
                                  <p className="mb-1 text-[11px] text-brand-text-muted">{message.senderId === ticket.userId ? "Vous" : "Équipe support"} · {message.createdAt.toLocaleString(getDateLocale(locale))}</p>
                                  <p className="whitespace-pre-wrap text-sm text-white">{message.content}</p>
                                </div>
                              ))}
                            </div>
                            <Separator className="my-3" />
                            <div className="flex items-center justify-between text-xs text-brand-text-muted">
                              <span>
                                {ticket.messages.length} message{ticket.messages.length !== 1 ? "s" : ""}
                              </span>
                              <span>Ticket #{ticket.id.slice(0, 8)}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </StaggerItem>
          </div>
        </div>
      </StaggerContainer>
    </PageTransition>
  );
}
