import { createAdminUser } from "@/app/admin/actions";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function NewAdminUserPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const superAdmin = await prisma.user.findFirst({ where: { id: session.user.id, status: "ACTIVE", role: "SUPER_ADMIN" }, select: { id: true } });
  if (!superAdmin) redirect("/admin/users");
  return <main className="mx-auto max-w-xl"><Link href="/admin/users" className="text-sm text-brand-yellow">← Utilisateurs</Link><h1 className="my-4 text-2xl font-display font-bold text-white">Créer un compte d’équipe</h1><form action={createAdminUser} className="space-y-4 rounded-xl border border-brand-border bg-brand-dark p-6"><label className="block text-sm text-white">Nom<input name="name" required minLength={2} maxLength={100} className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3"/></label><label className="block text-sm text-white">E-mail<input name="email" type="email" required maxLength={254} className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3"/></label><label className="block text-sm text-white">Mot de passe temporaire<input name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3"/><span className="mt-1 block text-xs text-brand-text-muted">Au moins 12 caractères. Transmettez-le à la personne par un canal sécurisé.</span></label><label className="block text-sm text-white">Rôle<select name="role" className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3"><option value="ADMIN">Admin</option><option value="SUPPORT">Support</option><option value="SUPER_ADMIN">Super Admin</option></select></label><button className="rounded-lg bg-brand-yellow px-4 py-2 font-semibold text-black">Créer le compte</button></form></main>;
}
