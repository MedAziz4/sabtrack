import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Connexion requise." }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Demande invalide." }, { status: 400 }); }
  const parsed = z.object({ locale: z.enum(["fr", "en", "ar-TN"]) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Langue invalide." }, { status: 400 });

  await prisma.user.update({ where: { id: session.user.id }, data: { locale: parsed.data.locale } });
  return NextResponse.json({ locale: parsed.data.locale });
}
