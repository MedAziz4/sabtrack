import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/primitives";

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const session = await auth(); if (!session?.user?.id) redirect("/login");
  const actor = await prisma.user.findFirst({ where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN"] } }, select: { id: true } });
  if (!actor) redirect("/app/dashboard");
  const page = Math.max(1, Math.min(10000, Number((await searchParams).page) || 1)); const take = 30;
  const [logs, total] = await Promise.all([prisma.auditLog.findMany({ include: { user: { select: { name: true, email: true } } }, orderBy: { createdAt: "desc" }, skip: (page - 1) * take, take }), prisma.auditLog.count()]);
  return <main className="space-y-6"><div><h1 className="text-2xl font-display font-bold text-white">Journal d’audit</h1><p className="mt-1 text-sm text-brand-text-muted">{total} action{total === 1 ? "" : "s"} enregistrée{total === 1 ? "" : "s"}</p></div><Card><CardContent className="overflow-x-auto p-0"><table className="w-full text-left text-sm"><thead><tr className="border-b border-brand-border text-xs uppercase text-brand-text-muted"><th className="p-4">Date</th><th className="p-4">Utilisateur</th><th className="p-4">Action</th><th className="p-4">Objet</th><th className="p-4">Référence</th></tr></thead><tbody className="divide-y divide-brand-border">{logs.map((log)=><tr key={log.id}><td className="whitespace-nowrap p-4 text-brand-text-muted">{log.createdAt.toLocaleString("fr-FR")}</td><td className="p-4 text-white">{log.user?.name ?? log.user?.email ?? "Système"}</td><td className="p-4 text-white">{log.action}</td><td className="p-4 text-brand-text-muted">{log.entity}</td><td className="p-4 font-mono text-xs text-brand-text-muted">{log.entityId}</td></tr>)}</tbody></table>{logs.length===0&&<p className="p-8 text-center text-sm text-brand-text-muted">Aucune action journalisée.</p>}</CardContent></Card><p className="text-right text-xs text-brand-text-muted">Page {page} · {total} entrées</p></main>;
}
