import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { AdminCharts } from "@/components/admin/admin-charts";

export default async function AdminAnalyticsPage() {
  const session = await auth(); if (!session?.user?.id) redirect("/login");
  const admin = await prisma.user.findFirst({ where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN"] } }, select: { id: true } });
  if (!admin) redirect("/app/dashboard");
  const periods = Array.from({ length: 12 }, (_, i) => { const start = new Date(); start.setDate(1); start.setHours(0,0,0,0); start.setMonth(start.getMonth() - 11 + i); return { start, end: new Date(start.getFullYear(), start.getMonth()+1,1), month: start.toLocaleDateString("fr-FR",{month:"short",year:"2-digit"}) }; });
  const monthlyData = await Promise.all(periods.map(async ({start,end,month})=>{ const [revenue,subs]=await Promise.all([prisma.payment.aggregate({where:{status:"PAID",currency:"EUR",createdAt:{gte:start,lt:end}},_sum:{amount:true}}),prisma.subscription.count({where:{createdAt:{gte:start,lt:end}}})]); return {month,revenue:Number(revenue._sum.amount??0),subscriptions:subs}; }));
  const [serviceCounts, clients, activeNow, canceled, created] = await Promise.all([
    prisma.subscription.findMany({where:{status:"ACTIVE"},select:{plan:{select:{service:{select:{name:true}}}}}}),
    prisma.user.count({where:{role:"CLIENT"}}),
    prisma.subscription.count({where:{status:"ACTIVE"}}),
    prisma.subscription.count({where:{status:"CANCELLED",updatedAt:{gte:new Date(Date.now()-90*86400000)}}}),
    prisma.subscription.count({where:{createdAt:{gte:new Date(Date.now()-90*86400000)}}}),
  ]);
  const distribution = Object.entries(serviceCounts.reduce<Record<string,number>>((counts,sub)=>{counts[sub.plan.service.name]=(counts[sub.plan.service.name]??0)+1;return counts;},{})).map(([name,value])=>({name,value}));
  const retention = created ? Math.max(0,Math.round((1-canceled/created)*100)) : 100;
  return <main className="space-y-6"><div><h1 className="text-2xl font-display font-bold text-white">Analytiques</h1><p className="mt-1 text-sm text-brand-text-muted">Données calculées depuis les paiements et abonnements enregistrés.</p></div><div className="grid gap-4 sm:grid-cols-3"><Card><CardContent className="p-5"><p className="text-xs text-brand-text-muted">Clients au total</p><p className="mt-2 text-2xl font-bold text-white">{clients}</p></CardContent></Card><Card><CardContent className="p-5"><p className="text-xs text-brand-text-muted">Abonnements actifs</p><p className="mt-2 text-2xl font-bold text-white">{activeNow}</p></CardContent></Card><Card><CardContent className="p-5"><p className="text-xs text-brand-text-muted">Rétention sur 90 jours (approx.)</p><p className="mt-2 text-2xl font-bold text-white">{retention}%</p></CardContent></Card></div><Card><CardHeader><CardTitle>Évolution sur 12 mois et répartition active</CardTitle></CardHeader><CardContent><AdminCharts monthlyData={monthlyData} pieData={distribution}/></CardContent></Card><Card><CardHeader><CardTitle>Prévisions</CardTitle></CardHeader><CardContent><p className="text-sm text-brand-text-muted">Les prochaines échéances sont visibles dans les abonnements. Les prévisions et cohortes nécessitent une fenêtre d’historique plus longue et un mode de facturation réel.</p></CardContent></Card></main>;
}
