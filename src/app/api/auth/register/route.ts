import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { consumeRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2, "Nom requis").max(100),
  email: z.string().trim().email("Email invalide").max(254),
  password: z.string().min(8, "Mot de passe trop court").max(128),
  locale: z.enum(["fr", "en", "ar-TN"]).optional(),
});

export async function POST(request: Request) {
  try {
    if (!(await consumeRateLimit("auth-register", 5, 900))) return NextResponse.json({ message: "Trop de tentatives. Réessayez dans quelques minutes." }, { status: 429 });
    const body: unknown = await request.json();
    const { name, email, password, locale } = schema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) return NextResponse.json({ message: "Email déjà utilisé." }, { status: 400 });

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: "CLIENT",
        emailVerified: new Date(),
        ...(locale ? { locale } : {}),
      },
    });
    return NextResponse.json({ id: user.id, email: user.email, name: user.name }, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ message: e.errors.map((err) => err.message).join(", ") }, { status: 400 });
    }
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 });
  }
}
