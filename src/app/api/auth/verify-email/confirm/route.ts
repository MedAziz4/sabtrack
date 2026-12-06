import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { z } from "zod";
import { consumeRateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Demande invalide." }, { status: 400 }); }
  const parsed = z.object({ email: z.string().trim().email().max(254), code: z.string().regex(/^\d{6}$/) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Saisissez l’adresse e-mail et le code à six chiffres." }, { status: 400 });
  const email = parsed.data.email.toLowerCase();
  const emailKey = createHash("sha256").update(email).digest("hex").slice(0, 16);
  if (!(await consumeRateLimit(`auth-verify-code-${emailKey}`, 5, 900))) return NextResponse.json({ message: "Trop de tentatives. Demandez un nouveau code dans quelques minutes." }, { status: 429 });
  const hashed = createHash("sha256").update(`${email}:${parsed.data.code}`).digest("hex");
  const record = await prisma.verificationToken.findFirst({ where: { identifier: email, token: hashed, expires: { gt: new Date() } } });
  if (!record) return NextResponse.json({ message: "Code incorrect ou expiré. Vérifiez le code ou demandez-en un nouveau." }, { status: 400 });
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, emailVerified: true } });
  if (!user) return NextResponse.json({ message: "Compte introuvable." }, { status: 404 });
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { emailVerified: user.emailVerified ?? new Date() } }),
    prisma.verificationToken.deleteMany({ where: { identifier: email } }),
  ]);
  return NextResponse.json({ verified: true });
}

export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get("email")?.trim().toLowerCase();
  const token = request.nextUrl.searchParams.get("token");
  if (!email || !token || token.length > 256) return NextResponse.redirect(new URL("/login?verified=invalid", request.url));
  const hashed = createHash("sha256").update(token).digest("hex");
  const record = await prisma.verificationToken.findFirst({ where: { identifier: email, token: hashed, expires: { gt: new Date() } } });
  if (!record) return NextResponse.redirect(new URL("/login?verified=invalid", request.url));
  await prisma.$transaction([
    prisma.user.updateMany({ where: { email, emailVerified: null }, data: { emailVerified: new Date() } }),
    prisma.verificationToken.deleteMany({ where: { identifier: email } }),
  ]);
  return NextResponse.redirect(new URL("/login?verified=success", request.url));
}
