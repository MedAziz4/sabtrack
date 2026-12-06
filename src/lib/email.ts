import { Resend } from "resend";

export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[email preview] to=${to} subject=${subject}`);
      return { delivered: false, preview: true };
    }
    throw new Error("Le service d'envoi d'e-mails n'est pas configuré.");
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM ?? "SubTrack <noreply@subtrack.app>",
    to,
    subject,
    html,
  });
  if (error) throw new Error("L'envoi de l'e-mail a échoué.");
  return { delivered: true, preview: false };
}

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]!);
}
