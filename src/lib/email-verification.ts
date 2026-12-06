import { randomInt, createHash } from "node:crypto";
import { prisma } from "@/lib/db";
import { escapeHtml, sendEmail } from "@/lib/email";

export async function sendVerificationCode(email: string, name: string | null) {
  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  const hashedCode = createHash("sha256").update(`${email}:${code}`).digest("hex");
  await prisma.verificationToken.deleteMany({ where: { identifier: email } });
  await prisma.verificationToken.create({
    data: {
      identifier: email,
      token: hashedCode,
      expires: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  try {
    const delivery = await sendEmail({
      to: email,
      subject: "Votre code de vérification SubTrack",
      html: `<p>Bonjour ${escapeHtml(name ?? "")},</p><p>Votre code de vérification SubTrack est :</p><p style="font-size:28px;font-weight:bold;letter-spacing:8px">${code}</p><p>Ce code expire dans 10 minutes. Si vous n’avez pas créé ce compte, ignorez cet e-mail.</p>`,
    });
    return delivery.preview ? { previewCode: code } : {};
  } catch (error) {
    await prisma.verificationToken.deleteMany({ where: { identifier: email, token: hashedCode } });
    throw error;
  }
}
