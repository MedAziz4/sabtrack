import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { PageTransition } from "@/components/shared/animations";
import { Card, CardContent } from "@/components/ui/primitives";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { Plus } from "lucide-react";
import { changeAdminRole } from "@/app/admin/actions";
import Link from "next/link";
import Image from "next/image";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export const metadata = { title: "Utilisateurs Admin | SubTrack Admin" };

const ADMIN_ROLES: Record<string, { label: string; variant: "admin" | "danger" | "success" | "info" }> = {
  SUPER_ADMIN: { label: "Super Admin", variant: "danger" },
  ADMIN: { label: "Admin", variant: "admin" },
  SUPPORT: { label: "Support", variant: "info" },
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const params = await searchParams;
  const session = await auth();
  const roleFilter = params.role || "";

  const role = roleFilter === "ADMIN" || roleFilter === "SUPPORT" || roleFilter === "SUPER_ADMIN"
    ? roleFilter
    : undefined;

  const adminUsers = await prisma.user.findMany({
    where: role ? { role } : { role: { not: "CLIENT" } },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      image: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <PageTransition>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-white mb-1">Utilisateurs Admin</h1>
          <p className="text-sm text-brand-text-muted">
            {adminUsers.length} utilisateur{adminUsers.length !== 1 ? "s" : ""} administrateur{adminUsers.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {session?.user.role === "SUPER_ADMIN" && <Link href="/admin/users/new" className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-brand-yellow text-black text-sm font-semibold hover:bg-brand-yellow/90 transition-colors"><Plus className="w-4 h-4" /> Nouvel utilisateur</Link>}
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <form className="flex flex-col sm:flex-row gap-3">
            <select
              name="role"
              defaultValue={roleFilter}
              className="h-10 rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none"
            >
              <option value="">Tous les rôles</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="ADMIN">Admin</option>
              <option value="SUPPORT">Support</option>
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
      {adminUsers.length === 0 ? (
        <Card>
          <EmptyState
            title="Aucun utilisateur admin"
            description="Ajoutez un nouvel utilisateur administrateur."
            action={session?.user.role === "SUPER_ADMIN" && <Link href="/admin/users/new" className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-brand-yellow text-black text-sm font-semibold"><Plus className="w-4 h-4" /> Ajouter</Link>}
          />
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border">
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Utilisateur</th>
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-center">Rôle</th>
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-center">Statut</th>
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Inscrit le</th>
                    <th className="px-6 py-4 text-xs font-semibold text-brand-text-muted uppercase tracking-wider text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {adminUsers.map((user) => {
                    const roleInfo = ADMIN_ROLES[user.role] || { label: user.role, variant: "default" as const };
                    return (
                      <tr key={user.id} className="hover:bg-brand-border/20 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {user.image ? (
                              <Image src={user.image} alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
                            ) : (
                              <div className="admin-user-avatar w-8 h-8 rounded-full bg-brand-yellow/20 flex items-center justify-center text-xs font-bold text-brand-yellow">
                                {(user.name || user.email).charAt(0).toUpperCase()}
                              </div>
                            )}
                            <span className="font-medium text-white">{user.name || "—"}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-brand-text-muted">{user.email}</td>
                        <td className="px-6 py-4 text-center">
                          <Badge variant={roleInfo.variant}>{roleInfo.label}</Badge>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Badge variant={user.status === "ACTIVE" ? "success" : "warning"}>
                            {user.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-brand-text-muted">
                          {new Date(user.createdAt).toLocaleDateString("fr-FR")}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {session?.user.role === "SUPER_ADMIN" && user.id !== session.user.id && (
                              <form action={changeAdminRole.bind(null, user.id)}>
                                <label className="sr-only" htmlFor={`role-${user.id}`}>Rôle de {user.email}</label>
                                <select id={`role-${user.id}`} name="role" defaultValue={user.role} className="rounded border border-brand-border bg-brand-dark p-1 text-xs text-white">
                                  <option value="ADMIN">Admin</option><option value="SUPPORT">Support</option><option value="SUPER_ADMIN">Super Admin</option>
                                </select>
                                <button className="ml-1 text-xs text-brand-yellow">Enregistrer</button>
                              </form>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </PageTransition>
  );
}
