import { prisma } from "@/lib/db";
import { PageTransition } from "@/components/shared/animations";
import { Card, CardContent } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/primitives";
import { Search } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export const metadata = { title: "Clients | SubTrack Admin" };

const STATUS_OPTIONS = [
  { value: "", label: "Tous les statuts" },
  { value: "ACTIVE", label: "Actif" },
  { value: "SUSPENDED", label: "Suspendu" },
  { value: "DELETED", label: "Supprimé" },
];

const STATUS_BADGE: Record<string, { variant: "default" | "success" | "danger" | "warning" }> = {
  ACTIVE: { variant: "success" },
  SUSPENDED: { variant: "warning" },
  DELETED: { variant: "danger" },
};

export default async function AdminClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string }>;
}) {
  const params = await searchParams;
  const search = params.search || "";
  const statusFilter = params.status || "";

  const where: Record<string, unknown> = { role: "CLIENT" };
  if (statusFilter) where.status = statusFilter;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }

  const [clients, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        image: true,
        createdAt: true,
        _count: { select: { subscriptions: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where }),
  ]);

  return (
    <PageTransition>
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-white mb-1">Clients</h1>
        <p className="text-sm text-brand-text-muted">
          {total} client{total !== 1 ? "s" : ""} enregistré{total !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <form className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-muted" />
              <input
                type="text"
                name="search"
                defaultValue={search}
                placeholder="Rechercher par nom ou email..."
                className="h-10 w-full rounded-lg border border-brand-border bg-brand-dark pl-9 pr-3 text-sm text-white placeholder:text-brand-text-muted focus:border-brand-green focus:outline-none focus:ring-1 focus:ring-brand-green/30"
              />
            </div>
            <select
              name="status"
              defaultValue={statusFilter}
              className="h-10 rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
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

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-brand-border">
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Client</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Statut</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-right">Abonnements</th>
                  <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Inscrit le</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {clients.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16">
                      <div className="flex flex-col items-center text-center">
                        <p className="text-lg font-semibold text-white mb-1">Aucun client trouvé</p>
                        <p className="text-sm text-brand-text-muted">Essayez d&apos;ajuster vos filtres de recherche.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  clients.map((client) => {
                    const badge = STATUS_BADGE[client.status] || { variant: "default" as const };
                    return (
                      <tr key={client.id} className="hover:bg-brand-border/20 transition-colors">
                        <td className="px-6 py-4">
                          <Link href={`/admin/clients/${client.id}`} className="flex items-center gap-3 group">
                            {client.image ? (
                              <Image src={client.image} alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-brand-yellow/20 flex items-center justify-center text-xs font-bold text-brand-yellow">
                                {(client.name || client.email).charAt(0).toUpperCase()}
                              </div>
                            )}
                            <span className="font-medium text-white group-hover:text-brand-yellow transition-colors">
                              {client.name || "—"}
                            </span>
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-brand-text-muted">{client.email}</td>
                        <td className="px-6 py-4">
                          <Badge variant={badge.variant}>{client.status}</Badge>
                        </td>
                        <td className="px-6 py-4 text-right text-brand-text-muted">{client._count.subscriptions}</td>
                        <td className="px-6 py-4 text-brand-text-muted">
                          {new Date(client.createdAt).toLocaleDateString("fr-FR")}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  );
}
