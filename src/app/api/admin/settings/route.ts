import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { z } from "zod";

const editableSettings = {
  app_name: z.string().trim().min(1).max(80),
  support_email: z.string().trim().email().max(254),
  default_currency: z.enum(["EUR", "USD", "TND"]),
  default_locale: z.enum(["fr", "en", "ar-TN"]),
  notification_email_enabled: z.enum(["true", "false"]),
  reminder_days_before: z.string().regex(/^(1|3|7)$/),
  renewal_reminder_enabled: z.enum(["true", "false"]),
} as const;

const defaults: Record<keyof typeof editableSettings, string> = {
  app_name: "SubTrack",
  support_email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@subtrack.app",
  default_currency: "EUR",
  default_locale: "fr",
  notification_email_enabled: "true",
  reminder_days_before: "7",
  renewal_reminder_enabled: "true",
};

async function getSettingsAdmin() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await prisma.user.findFirst({
    where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN"] } },
    select: { id: true },
  });
  return user;
}

export async function GET() {
  if (!(await getSettingsAdmin())) return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
  const stored = await prisma.setting.findMany();
  const settings = { ...defaults };
  for (const item of stored) {
    if (item.key in editableSettings) settings[item.key as keyof typeof editableSettings] = item.value;
  }
  return NextResponse.json({ settings });
}

export async function POST(request: Request) {
  const admin = await getSettingsAdmin();
  if (!admin) return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Corps JSON invalide." }, { status: 400 });
  }
  const parsed = z.object({ settings: z.record(z.string(), z.string()) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Paramètres invalides." }, { status: 400 });

  const values: Array<{ key: keyof typeof editableSettings; value: string }> = [];
  for (const [key, value] of Object.entries(parsed.data.settings)) {
    if (!(key in editableSettings)) continue;
    const settingKey = key as keyof typeof editableSettings;
    const result = editableSettings[settingKey].safeParse(value);
    if (!result.success) return NextResponse.json({ message: `Valeur invalide pour ${settingKey}.` }, { status: 400 });
    values.push({ key: settingKey, value: result.data });
  }

  await prisma.$transaction(values.map(({ key, value }) =>
    prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } })
  ));
  if (values.length) await prisma.auditLog.create({ data: { userId: admin.id, action: "GLOBAL_SETTINGS_UPDATED", entity: "Setting", entityId: values.map(({ key }) => key).join(",") } });
  return NextResponse.json({ success: true });
}
