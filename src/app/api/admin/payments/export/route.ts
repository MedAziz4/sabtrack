import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

function csv(value: string) { return `"${value.replace(/"/g, '""')}"`; }

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Connexion requise." }, { status: 401 });
  const admin = await prisma.user.findFirst({ where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN"] } }, select: { id: true } });
  if (!admin) return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
  const from = request.nextUrl.searchParams.get("from"); const to = request.nextUrl.searchParams.get("to"); const status = request.nextUrl.searchParams.get("status");
  const where: { status?: "PAID" | "PENDING" | "PROCESSING" | "FAILED" | "REFUNDED"; createdAt?: { gte?: Date; lte?: Date } } = {};
  if (status === "PAID" || status === "PENDING" || status === "PROCESSING" || status === "FAILED" || status === "REFUNDED") where.status = status;
  if (from || to) { where.createdAt = {}; if (from && !Number.isNaN(Date.parse(from))) where.createdAt.gte = new Date(from); if (to && !Number.isNaN(Date.parse(to))) where.createdAt.lte = new Date(`${to}T23:59:59`); }
  const payments = await prisma.payment.findMany({
    where,
    include: {
      subscription: {
        include: {
          user: { select: { email: true, name: true } },
          plan: { include: { service: { select: { name: true } } } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 10000,
  });
  const rows = [["Référence", "Date", "Client", "E-mail", "Service", "Plan", "Montant", "Devise", "Code promo", "Remise", "Statut", "Méthode"], ...payments.map((payment) => [payment.id, payment.createdAt.toISOString(), payment.subscription.user.name ?? "", payment.subscription.user.email, payment.subscription.plan.service.name, payment.subscription.plan.name, Number(payment.amount).toFixed(2), payment.currency, payment.promoCode ?? "", Number(payment.discountAmount).toFixed(2), payment.status, payment.method])];
  const output = `\uFEFF${rows.map((row) => row.map(csv).join(",")).join("\r\n")}`;
  return new NextResponse(output, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=SubTrack-paiements.csv", "Cache-Control": "private, no-store" } });
}
