import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ServiceForm } from "../new/page";
import { saveService } from "../actions";

export default async function EditServicePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const [service, categories] = await Promise.all([
    prisma.service.findUnique({ where: { id } }),
    prisma.category.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  if (!service) notFound();
  return <main className="mx-auto max-w-2xl"><Link href="/admin/catalog/services" className="text-sm text-brand-yellow">← Services</Link><h1 className="my-4 text-2xl font-display font-bold text-white">Modifier {service.name}</h1><ServiceForm categories={categories} service={service} action={saveService.bind(null, service.id)} error={error} /></main>;
}
