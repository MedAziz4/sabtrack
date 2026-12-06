"use server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

export async function replyToTicket(ticketId: string, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const staff = await prisma.user.findFirst({ where: { id: session.user.id, status: "ACTIVE", role: { in: ["ADMIN", "SUPER_ADMIN", "SUPPORT"] } }, select: { id: true } });
  if (!staff) throw new Error("Accès refusé.");
  const parsed = z.string().trim().min(1).max(10000).safeParse(formData.get("message"));
  if (!parsed.success) throw new Error("Le message ne peut pas être vide et doit faire moins de 10 000 caractères.");
  await prisma.$transaction(async (tx) => {
    await tx.ticketMessage.create({ data: { ticketId, senderId: staff.id, content: parsed.data } });
    await tx.supportTicket.update({ where: { id: ticketId }, data: { status: "IN_PROGRESS", assignedToId: staff.id } });
  });
  revalidatePath(`/admin/tickets/${ticketId}`); revalidatePath("/admin/tickets");
}
