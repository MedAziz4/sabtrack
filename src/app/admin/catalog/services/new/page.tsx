import { prisma } from "@/lib/db";
import { saveService } from "../actions";
import Link from "next/link";
import { ServiceLogo } from "@/components/catalog/service-logo";
import { UiverseUploadButton } from "@/components/ui/uiverse-upload-button";

export default async function NewServicePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const categories = await prisma.category.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  return <main className="mx-auto max-w-2xl"><Link href="/admin/catalog/services" className="text-sm text-brand-yellow">← Services</Link><h1 className="my-4 text-2xl font-display font-bold text-white">Nouveau service</h1><ServiceForm categories={categories} action={saveService.bind(null, null)} error={error} /></main>;
}

export function ServiceForm({ categories, action, service, error }: { categories: { id: string; name: string }[]; action: (formData: FormData) => Promise<void>; service?: { name: string; slug: string; description: string; logo: string; websiteUrl: string | null; categoryId: string; active: boolean }; error?: string }) {
  const fields: { name: string; label: string; type: string; value: string }[] = [
    { name: "name", label: "Nom", type: "text", value: service?.name ?? "" },
    { name: "slug", label: "Identifiant URL", type: "text", value: service?.slug ?? "" },
    { name: "websiteUrl", label: "Site officiel", type: "url", value: service?.websiteUrl ?? "" },
  ];
  return <form action={action} className="space-y-4 rounded-xl border border-brand-border bg-brand-dark p-6">
    {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error === "logo-size" ? "L’image dépasse la taille maximale de 2 Mo." : error === "logo-storage" ? "Le stockage des images n’est pas configuré ou le téléversement a échoué." : "Format non pris en charge. Choisissez une image PNG, JPG ou WebP."}</p>}
    {fields.map(({ name, label, type, value }) => <label key={name} className="block text-sm text-white">{label}<input name={name} type={type} defaultValue={value} required={name !== "websiteUrl"} className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3"/></label>)}
    <div className="flex items-center gap-4 rounded-lg border border-brand-border p-4">
      <ServiceLogo src={service?.logo} name={service?.name ?? "Service"} size={56}/>
      <div className="min-w-0 flex-1 text-sm text-white"><p>Logo du service</p><div className="mt-2"><UiverseUploadButton name="logo" accept="image/png,image/jpeg,image/webp" /></div><span className="mt-1 block text-xs text-brand-text-muted">PNG, JPG ou WebP · 2 Mo maximum{service ? " · Laissez vide pour conserver le logo actuel" : ""}</span></div>
    </div>
    <label className="block text-sm text-white">Description<textarea name="description" required minLength={10} maxLength={5000} defaultValue={service?.description} rows={4} className="mt-1 w-full rounded-lg border border-brand-border bg-brand-black p-3"/></label>
    <label className="block text-sm text-white">Catégorie<select name="categoryId" required defaultValue={service?.categoryId} className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3">{categories.map((c)=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
    <label className="block text-sm text-white">Statut<select name="active" defaultValue={String(service?.active ?? true)} className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3"><option value="true">Actif</option><option value="false">Archivé</option></select></label>
    <button className="rounded-lg bg-brand-yellow px-4 py-2 font-semibold text-black">Enregistrer</button>
  </form>;
}
