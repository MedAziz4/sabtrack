import { prisma } from "@/lib/db";
import { savePlan } from "../actions";
import { PlanForm } from "./form";
import Link from "next/link";

export default async function NewPlanPage() {
  const services = await prisma.service.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } });
  return <main className="mx-auto max-w-2xl"><Link href="/admin/catalog/plans" className="text-sm text-brand-yellow">← Plans</Link><h1 className="my-4 text-2xl font-display font-bold text-white">Nouveau plan</h1><PlanForm services={services} action={savePlan.bind(null, null)} /></main>;
}
