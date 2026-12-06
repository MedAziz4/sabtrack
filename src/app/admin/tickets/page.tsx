import { prisma } from "@/lib/db";
import { PageTransition } from "@/components/shared/animations";
import { Card, CardContent } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/primitives";
import { Eye, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { resolveTicket } from "@/app/admin/actions";

export const metadata = { title: "Tickets | SubTrack Admin" };

const TICKET_STATUS_LABELS: Record<string, { label: string }> = {
  OPEN: { label: "Ouvert" },
  IN_PROGRESS: { label: "En cours" },
  RESOLVED: { label: "Résolu" },
  CLOSED: { label: "Fermé" },
};

export default async function AdminTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; priority?: string }>;
}) {
  const params = await searchParams;
  const statusFilter = params.status || "";
  const priorityFilter = params.priority || "";

  const where: Record<string, unknown> = {};
  if (statusFilter) where.status = statusFilter;
  if (priorityFilter) where.priority = priorityFilter;

  const tickets = await prisma.supportTicket.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true, status: true } },
      _count: { select: { messages: true } },
    },
    orderBy: [
      { priority: "asc" },
      { createdAt: "desc" },
    ],
  });

  const PRIORITY_BADGE: Record<string, { variant: "default" | "warning" | "danger" | "info" }> = {
    LOW: { variant: "info" },
    MEDIUM: { variant: "default" },
    HIGH: { variant: "warning" },
    URGENT: { variant: "danger" },
  };

  const STATUS_BADGE: Record<string, { variant: "default" | "success" | "warning" | "info" }> = {
    OPEN: { variant: "warning" },
    IN_PROGRESS: { variant: "info" },
    RESOLVED: { variant: "success" },
    CLOSED: { variant: "default" },
  };

  return (
    <PageTransition>
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-white mb-1">Tickets de support</h1>
        <p className="text-sm text-brand-text-muted">
          {tickets.length} ticket{tickets.length !== 1 ? "s" : ""} au total
        </p>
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
              {Object.entries(TICKET_STATUS_LABELS).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
            <select
              name="priority"
              defaultValue={priorityFilter}
              className="h-10 rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none"
            >
              <option value="">Toutes les priorités</option>
              <option value="LOW">Basse</option>
              <option value="MEDIUM">Moyenne</option>
              <option value="HIGH">Haute</option>
              <option value="URGENT">Urgente</option>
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

      {/* List */}
      {tickets.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-lg font-semibold text-white mb-1">Aucun ticket trouvé</p>
            <p className="text-sm text-brand-text-muted">Aucun ticket ne correspond à vos filtres.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => {
            const statusBadge = STATUS_BADGE[ticket.status] || { variant: "default" as const };
            const priorityBadge = PRIORITY_BADGE[ticket.priority] || { variant: "default" as const };
            return (
              <Card key={ticket.id} hover>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Link
                          href={`/admin/tickets/${ticket.id}`}
                          className="text-sm font-semibold text-white hover:text-brand-yellow transition-colors"
                        >
                          {ticket.subject}
                        </Link>
                        <Badge variant={priorityBadge.variant}>{ticket.priority}</Badge>
                        <Badge variant={statusBadge.variant}>{TICKET_STATUS_LABELS[ticket.status]?.label || ticket.status}</Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-brand-text-muted">
                        <span>
                          Par: {ticket.user.name || ticket.user.email}
                        </span>
                        <span>{ticket._count.messages} message{ticket._count.messages !== 1 ? "s" : ""}</span>
                        <span>Créé le {new Date(ticket.createdAt).toLocaleDateString("fr-FR")}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/admin/tickets/${ticket.id}`}
                        className="h-8 px-3 rounded-lg border border-brand-border text-xs font-medium text-brand-text-muted hover:text-white hover:border-brand-green/30 transition-colors flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Voir
                      </Link>
                      {ticket.status !== "CLOSED" && (
                        <form action={resolveTicket.bind(null, ticket.id)}>
                          <button
                            type="submit"
                            title="Marquer résolu"
                            className="h-8 px-3 rounded-lg border border-brand-green/30 text-xs font-medium text-brand-green hover:bg-brand-green/10 transition-colors flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Résoudre
                          </button>
                        </form>
                      )}
                    </div>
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
