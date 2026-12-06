import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { z } from "zod";
import { consumeRateLimit } from "@/lib/rate-limit";
import { sendVerificationCode } from "@/lib/email-verification";

export async function POST(request: Request) {
  if (!(await consumeRateLimit("auth-verify-email", 3, 900))) return NextResponse.json({ message: "Trop de demandes. Réessayez dans quelques minutes." }, { status: 429 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Demande invalide." }, { status: 400 }); }
  const parsed = z.object({ email: z.string().trim().email().max(254) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Saisissez une adresse e-mail valide." }, { status: 400 });
  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true, name: true, emailVerified: true } });
  if (user && !user.emailVerified) {
    try {
      const delivery = await sendVerificationCode(user.email, user.name);
      return NextResponse.json({ message: "Un code de vérification vient d’être envoyé si cette adresse attend une confirmation.", ...(delivery.previewCode ? { previewCode: delivery.previewCode } : {}) });
    } catch {
      return NextResponse.json({ message: "L’e-mail n’a pas pu être envoyé. Réessayez plus tard ou contactez l’administrateur." }, { status: 503 });
    }
  }
  return NextResponse.json({ message: "Un code de vérification vient d’être envoyé si cette adresse attend une confirmation." });
}
