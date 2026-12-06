import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Connexion requise." }, { status: 401 });
  const { id } = await params;
  const invoice = await prisma.invoice.findFirst({ where: { id, subscription: { userId: session.user.id } }, include: { payment: true, subscription: { include: { user: true, plan: { include: { service: true } } } } } });
  if (!invoice) return NextResponse.json({ message: "Facture introuvable." }, { status: 404 });
  const pdf = new jsPDF();
  pdf.setFontSize(22); pdf.text("SubTrack", 20, 22);
  pdf.setFontSize(16); pdf.text("Facture", 20, 38);
  pdf.setFontSize(11);
  pdf.text(`Référence : ${invoice.id}`, 20, 52);
  pdf.text(`Date : ${invoice.createdAt.toLocaleDateString("fr-FR")}`, 20, 61);
  pdf.text(`Client : ${invoice.subscription.user.name ?? invoice.subscription.user.email}`, 20, 70);
  pdf.text(`Service : ${invoice.subscription.plan.service.name} — ${invoice.subscription.plan.name}`, 20, 79);
  pdf.text(`Montant : ${Number(invoice.amount).toFixed(2)} ${invoice.currency}`, 20, 88);
  pdf.text(`Statut : ${invoice.payment.status}`, 20, 97);
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  return new NextResponse(bytes, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="facture-${invoice.id}.pdf"`, "Cache-Control": "private, no-store" } });
}
