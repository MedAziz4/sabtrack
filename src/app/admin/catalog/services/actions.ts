"use server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { del, put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const serviceSchema = z.object({ name: z.string().trim().min(2).max(100), slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100), description: z.string().trim().min(10).max(5000), websiteUrl: z.union([z.literal(""), z.string().url().max(255)]), categoryId: z.string().min(1), active: z.enum(["true", "false"]) });
const MAX_LOGO_SIZE = 2 * 1024 * 1024;

async function saveLogo(file: File, serviceId: string | null): Promise<string> {
  const formPath = serviceId ? `/admin/catalog/services/${serviceId}` : "/admin/catalog/services/new";
  if (file.size > MAX_LOGO_SIZE) redirect(`${formPath}?error=logo-size`);

  const bytes = new Uint8Array(await file.arrayBuffer());
  let extension: string | null = null;
  if (file.type === "image/png" && bytes.length >= 8 && bytes.slice(0, 8).every((value, index) => value === [137, 80, 78, 71, 13, 10, 26, 10][index])) extension = "png";
  if (file.type === "image/jpeg" && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) extension = "jpg";
  if (file.type === "image/webp" && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") extension = "webp";
  if (!extension || !bytes.length) redirect(`${formPath}?error=logo-format`);

  const filename = `${randomUUID()}.${extension}`;
  if (process.env.VERCEL || process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const blob = await put(`catalog-logos/${filename}`, file, {
        access: "public",
        addRandomSuffix: false,
      });
      return blob.url;
    } catch {
      redirect(`${formPath}?error=logo-storage`);
    }
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), bytes, { flag: "wx" });
  return `/api/catalog/logos/${filename}`;
}

async function actor() {
  const session = await auth(); if (!session?.user?.id) redirect("/login");
  const user = await prisma.user.findFirst({ where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN"] } }, select: { id: true } });
  if (!user) throw new Error("Accès refusé."); return user;
}

export async function saveService(serviceId: string | null, formData: FormData) {
  const user = await actor();
  const fields = Object.fromEntries(formData);
  delete fields.logo;
  const parsed = serviceSchema.safeParse(fields);
  if (!parsed.success) throw new Error("Vérifiez les champs du service.");
  const value = parsed.data;
  const category = await prisma.category.findFirst({ where: { id: value.categoryId, active: true }, select: { id: true } });
  if (!category) throw new Error("Catégorie invalide.");
  const previousService = serviceId ? await prisma.service.findUnique({ where: { id: serviceId }, select: { logo: true } }) : null;
  if (serviceId && !previousService) throw new Error("Service introuvable.");
  const uploadedLogo = formData.get("logo");
  const logo = uploadedLogo instanceof File && uploadedLogo.size > 0
    ? await saveLogo(uploadedLogo, serviceId)
    : previousService?.logo ?? "";
  const data = { name: value.name, slug: value.slug, description: value.description, logo, websiteUrl: value.websiteUrl || null, categoryId: category.id, active: value.active === "true" };
  const service = serviceId ? await prisma.service.update({ where: { id: serviceId }, data }) : await prisma.service.create({ data });
  if (previousService?.logo.startsWith("/api/catalog/logos/") && previousService.logo !== logo) {
    const stillUsed = await prisma.service.count({ where: { logo: previousService.logo } });
    if (!stillUsed) await unlink(path.join(process.cwd(), "public", "uploads", path.basename(previousService.logo))).catch(() => undefined);
  } else if (previousService?.logo.startsWith("https://") && previousService.logo !== logo) {
    const isVercelBlob = (() => {
      try { return new URL(previousService.logo).hostname.endsWith(".public.blob.vercel-storage.com"); }
      catch { return false; }
    })();
    if (isVercelBlob) {
      const stillUsed = await prisma.service.count({ where: { logo: previousService.logo } });
      if (!stillUsed) await del(previousService.logo).catch(() => undefined);
    }
  }
  await prisma.auditLog.create({ data: { userId: user.id, action: serviceId ? "SERVICE_UPDATED" : "SERVICE_CREATED", entity: "Service", entityId: service.id } });
  revalidatePath("/catalogue"); revalidatePath("/admin/catalog/services");
  redirect("/admin/catalog/services");
}
