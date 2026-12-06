import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Connexion requise." }, { status: 401 });
  const admin = await prisma.user.findFirst({ where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN"] } }, select: { id: true } });
  if (!admin) return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
  const { id } = await params;
  const payment = await prisma.payment.findUnique({ where: { id }, include: { subscription: { include: { user: true, plan: { include: { service: true } } } } } });
  if (!payment) return NextResponse.json({ message: "Paiement introuvable." }, { status: 404 });
  const pdf = new jsPDF(); pdf.setFontSize(22); pdf.text("SubTrack", 20, 22); pdf.setFontSize(16); pdf.text("Reçu de paiement", 20, 38); pdf.setFontSize(11);
  pdf.text(`Référence : ${payment.id}`, 20, 52); pdf.text(`Date : ${payment.createdAt.toLocaleDateString("fr-FR")}`, 20, 61); pdf.text(`Client : ${payment.subscription.user.email}`, 20, 70); pdf.text(`Service : ${payment.subscription.plan.service.name} — ${payment.subscription.plan.name}`, 20, 79); pdf.text(`Montant : ${Number(payment.amount).toFixed(2)} ${payment.currency}`, 20, 88); pdf.text(`Statut : ${payment.status}`, 20, 97);
  return new NextResponse(new Uint8Array(pdf.output("arraybuffer")), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="recu-${payment.id}.pdf"`, "Cache-Control": "private, no-store" } });
}
