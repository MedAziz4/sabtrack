import { auth, signOut } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/shared/animations";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Input, Label, Badge, Separator } from "@/components/ui/primitives";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { Currency } from "@/types";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { getDateLocale } from "@/lib/utils";

type ProfileData = { id: string; name: string | null; email: string; phone: string | null; locale: string; currency: string; role: string; status: string; createdAt: Date };

async function updateProfile(formData: FormData) {
  "use server";

  const parsed = z.object({ name: z.string().trim().min(2).max(100), phone: z.string().trim().max(30) }).safeParse({ name: formData.get("name"), phone: formData.get("phone") ?? "" });
  if (!parsed.success) redirect("/app/profile?profile=invalid");

  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: parsed.data.name, phone: parsed.data.phone || null },
    });

  } catch {
    redirect("/app/profile?profile=error");
  }
  redirect("/app/profile?profile=saved");
}

async function deleteAccount(formData: FormData) {
  "use server";
  const confirmation = formData.get("confirmation");
  if (confirmation !== "SUPPRIMER") throw new Error("Saisissez SUPPRIMER pour confirmer.");
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const now = Date.now();
  await prisma.$transaction([
    prisma.user.update({ where: { id: session.user.id }, data: { status: "DELETED", authVersion: { increment: 1 }, email: `deleted-${session.user.id}-${now}@deleted.subtrack.invalid`, name: "Compte supprimé", phone: null, password: null } }),
    prisma.session.deleteMany({ where: { userId: session.user.id } }),
    prisma.passwordResetToken.deleteMany({ where: { userId: session.user.id } }),
    prisma.verificationToken.deleteMany({ where: { identifier: session.user.email ?? "" } }),
  ]);
  await signOut({ redirectTo: "/" });
}

async function changePassword(formData: FormData) {
  "use server";
  const parsed = z.object({ currentPassword: z.string().min(1).max(128), newPassword: z.string().min(12).max(128), confirmPassword: z.string().min(12).max(128) }).safeParse({ currentPassword: formData.get("currentPassword"), newPassword: formData.get("newPassword"), confirmPassword: formData.get("confirmPassword") });
  if (!parsed.success || parsed.data.newPassword !== parsed.data.confirmPassword) redirect("/app/profile?password=invalid");
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { password: true } });
  if (!user?.password || !(await bcrypt.compare(parsed.data.currentPassword, user.password))) redirect("/app/profile?password=incorrect");
  await prisma.user.update({ where: { id: session.user.id }, data: { password: await bcrypt.hash(parsed.data.newPassword, 12), authVersion: { increment: 1 } } });
  await signOut({ redirectTo: "/login?password=reset" });
}

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ password?: string; profile?: string }> }) {
  const { password: passwordMessage, profile: profileMessage } = await searchParams;
  const session = await auth();
  if (!session?.user) redirect("/login");

  let dbUser: ProfileData | null = null;
  let error: string | null = null;

  try {
    dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        locale: true,
        currency: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });
  } catch {
    error = "Impossible de charger le profil.";
  }

  if (!dbUser && !error) {
    redirect("/login");
  }

  const formatCurrency = (currency: string, locale: string) =>
    new Intl.NumberFormat(getDateLocale(locale), { style: "currency", currency: currency as Currency }).format(0);

  return (
    <PageTransition>
      <StaggerContainer>
        <StaggerItem>
          <div className="mb-6">
            <h1 className="text-2xl font-bold font-display text-white">
              Mon profil
            </h1>
            <p className="text-sm text-brand-text-muted mt-1">
              Gérez vos informations personnelles et vos préférences
            </p>
          </div>
        </StaggerItem>

        {error && (
          <StaggerItem>
            <Card>
              <CardContent className="p-6">
                <p className="text-red-400 text-sm">{error}</p>
              </CardContent>
            </Card>
          </StaggerItem>
        )}

        {dbUser && (
          <>
            {profileMessage && <StaggerItem><p role="status" className={`rounded-lg border p-3 text-sm ${profileMessage === "saved" ? "border-brand-green/30 bg-brand-green/10 text-brand-green-light" : "border-red-500/30 bg-red-500/10 text-red-400"}`}>{profileMessage === "saved" ? "Profil mis à jour." : profileMessage === "invalid" ? "Vérifiez le nom et le numéro de téléphone." : "La mise à jour a échoué. Réessayez."}</p></StaggerItem>}
            {passwordMessage && <StaggerItem><p role="status" className="rounded-lg border border-brand-green/30 bg-brand-green/10 p-3 text-sm text-brand-green-light">{passwordMessage === "incorrect" ? "Le mot de passe actuel est incorrect." : passwordMessage === "invalid" ? "Vérifiez les mots de passe saisis. Le nouveau mot de passe doit comporter 12 caractères." : "Votre mot de passe a été modifié. Connectez-vous à nouveau."}</p></StaggerItem>}
            <StaggerItem>
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Informations personnelles</CardTitle>
                      <CardDescription>
                        Modifiez vos informations de compte
                      </CardDescription>
                    </div>
                    <Badge variant={dbUser.status === "ACTIVE" ? "success" : "warning"}>
                      {dbUser.status === "ACTIVE" ? "Actif" : dbUser.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <form action={updateProfile} className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nom complet</Label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        defaultValue={dbUser.name || ""}
                        placeholder="Votre nom complet"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Adresse email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        defaultValue={dbUser.email}
                        readOnly
                        className="opacity-70 cursor-not-allowed bg-brand-border/30"
                      />
                      <p className="text-xs text-brand-text-muted">
                        L&apos;adresse e-mail ne peut pas être modifiée.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Téléphone</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        defaultValue={dbUser.phone || ""}
                        placeholder="+216 00 000 000"
                      />
                    </div>

                    <CardFooter className="px-0 pt-2">
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 h-10 px-4 py-2 bg-brand-green hover:bg-brand-green-light text-white shadow-lg shadow-brand-green/20 active:scale-[0.97]"
                      >
                        Enregistrer les modifications
                      </button>
                    </CardFooter>
                  </form>
                </CardContent>
              </Card>
            </StaggerItem>

            <StaggerItem>
              <Card id="security">
                <CardHeader><CardTitle>Changer le mot de passe</CardTitle><CardDescription>Après modification, vous serez déconnecté de tous vos appareils.</CardDescription></CardHeader>
                <CardContent><form action={changePassword} className="space-y-4"><label className="block text-sm text-white">Mot de passe actuel<input name="currentPassword" type="password" required maxLength={128} autoComplete="current-password" className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3"/></label><label className="block text-sm text-white">Nouveau mot de passe<input name="newPassword" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3"/></label><label className="block text-sm text-white">Confirmer le nouveau mot de passe<input name="confirmPassword" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3"/></label><button className="rounded-lg bg-brand-green px-4 py-2 font-medium text-white">Mettre à jour le mot de passe</button></form></CardContent>
              </Card>
            </StaggerItem>

            <StaggerItem>
              <Card className="border-red-500/30">
                <CardHeader><CardTitle>Supprimer mon compte</CardTitle><CardDescription>Votre accès sera désactivé et vos informations personnelles anonymisées. Les factures conservées pour la comptabilité ne seront pas effacées.</CardDescription></CardHeader>
                <CardContent><form action={deleteAccount} className="flex flex-col gap-3 sm:flex-row sm:items-end"><label htmlFor="confirmation" className="flex-1 text-sm text-white">Tapez SUPPRIMER pour confirmer<input id="confirmation" name="confirmation" required className="mt-1 h-10 w-full rounded-lg border border-brand-border bg-brand-black px-3"/></label><ConfirmSubmitButton confirmation="Confirmer la suppression définitive du compte ?" className="h-10">Supprimer mon compte</ConfirmSubmitButton></form></CardContent>
              </Card>
            </StaggerItem>

            <StaggerItem>
              <Card>
                <CardHeader>
                  <CardTitle>Détails du compte</CardTitle>
                  <CardDescription>
                    Informations supplémentaires sur votre compte
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-brand-text-muted">Rôle</span>
                    <Badge variant="admin">
                      {dbUser.role === "CLIENT" && "Client"}
                      {dbUser.role === "ADMIN" && "Administrateur"}
                      {dbUser.role === "SUPPORT" && "Support"}
                      {dbUser.role === "SUPER_ADMIN" && "Super Admin"}
                    </Badge>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-brand-text-muted">Devise</span>
                    <span className="text-sm text-white font-medium">
                      {formatCurrency(dbUser.currency, dbUser.locale)}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-brand-text-muted">Langue</span>
                    <span className="text-sm text-white font-medium">
                      {dbUser.locale === "fr" ? "Français" : dbUser.locale === "en" ? "English" : "العربية التونسية"}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-brand-text-muted">Membre depuis</span>
                    <span className="text-sm text-white font-medium">
                      {new Date(dbUser.createdAt).toLocaleDateString(getDateLocale(dbUser.locale), {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          </>
        )}
      </StaggerContainer>
    </PageTransition>
  );
}
