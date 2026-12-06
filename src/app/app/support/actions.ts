"use server";

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export type SupportFormState = { error?: string; success?: boolean; id?: string };

export async function createSupportTicket(_previousState: SupportFormState, formData: FormData): Promise<SupportFormState> {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const parsed = z.object({ subject: z.string().trim().min(4).max(255), priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]), message: z.string().trim().min(10).max(10000) }).safeParse({ subject: formData.get("subject"), priority: formData.get("priority") || "MEDIUM", message: formData.get("message") });
  if (!parsed.success) return { error: "Vérifiez l’objet, la priorité et le message (10 caractères minimum)." };

  try {
    const ticket = await prisma.supportTicket.create({
      data: {
        userId: session.user.id,
        subject: parsed.data.subject,
        priority: parsed.data.priority,
        messages: {
          create: {
            senderId: session.user.id,
            content: parsed.data.message,
          },
        },
      },
      include: { messages: true },
    });

    revalidatePath("/app/support");
    return { success: true, id: ticket.id };
  } catch {
    return { error: "Impossible de créer le ticket. Veuillez réessayer." };
  }
}
