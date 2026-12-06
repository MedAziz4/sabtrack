import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { replyToTicket } from "./actions";
import Link from "next/link";

export default async function AdminTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const staff = await prisma.user.findFirst({ where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN", "SUPPORT"] } }, select: { id: true } });
  if (!staff) redirect("/app/dashboard");
  const { id } = await params;
  const ticket = await prisma.supportTicket.findUnique({ where: { id }, include: { user: { select: { name: true, email: true } }, messages: { orderBy: { createdAt: "asc" } } } });
  if (!ticket) notFound();
  const senderIds = [...new Set(ticket.messages.map((message) => message.senderId))];
  const senders = await prisma.user.findMany({ where: { id: { in: senderIds } }, select: { id: true, name: true, email: true, role: true } });
  const senderById = new Map(senders.map((sender) => [sender.id, sender]));
  return <main className="mx-auto max-w-4xl space-y-6"><div><Link href="/admin/tickets" className="text-sm text-brand-yellow">← File des tickets</Link><h1 className="mt-3 text-2xl font-display font-bold text-white">{ticket.subject}</h1><p className="mt-1 text-sm text-brand-text-muted">{ticket.user.name ?? ticket.user.email} · {ticket.status} · {ticket.priority}</p></div><section className="space-y-3">{ticket.messages.map((message) => { const sender = senderById.get(message.senderId); return <article key={message.id} className="rounded-xl border border-brand-border bg-brand-dark p-5"><p className="mb-2 text-xs text-brand-text-muted">{sender?.name ?? sender?.email ?? "Compte supprimé"} · {message.createdAt.toLocaleString("fr-FR")}</p><p className="whitespace-pre-wrap text-sm text-white">{message.content}</p></article>; })}</section>{ticket.status !== "CLOSED" && <form action={replyToTicket.bind(null, ticket.id)} className="space-y-3 rounded-xl border border-brand-border bg-brand-dark p-5"><label htmlFor="message" className="text-sm font-medium text-white">Répondre au client</label><textarea id="message" name="message" required maxLength={10000} rows={5} className="w-full rounded-lg border border-brand-border bg-brand-black p-3 text-sm text-white"/><button className="rounded-lg bg-brand-yellow px-4 py-2 font-medium text-black">Envoyer la réponse</button></form>}</main>;
}
