import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { savePlan } from "../actions";
import { PlanForm } from "../new/form";

export default async function EditPlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [plan, services] = await Promise.all([
    prisma.plan.findUnique({ where: { id } }),
    prisma.service.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  if (!plan) notFound();
  return <main className="mx-auto max-w-2xl"><Link href="/admin/catalog/plans" className="text-sm text-brand-yellow">← Plans</Link><h1 className="my-4 text-2xl font-display font-bold text-white">Modifier {plan.name}</h1><PlanForm services={services} plan={plan} action={savePlan.bind(null, plan.id)} /></main>;
}
