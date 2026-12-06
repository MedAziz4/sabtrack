import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/shared/animations";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Label } from "@/components/ui/primitives";
import { Currency } from "@/types";
import { ThemePicker } from "@/components/app/theme-picker";
import Link from "next/link";
import { KeyRound, ShieldCheck } from "lucide-react";

type SettingsUser = { id: string; name: string | null; email: string; phone: string | null; locale: string; currency: string; role: string; status: string; createdAt: Date };

const CURRENCY_OPTIONS: { value: Currency; label: string }[] = [
  { value: "EUR", label: "Euro (EUR)" },
  { value: "USD", label: "Dollar américain (USD)" },
  { value: "TND", label: "Dinar tunisien (TND)" },
];

const LOCALE_OPTIONS: { value: string; label: string }[] = [
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
  { value: "ar-TN", label: "العربية التونسية (تونسي)" },
];

async function updateSettings(formData: FormData) {
  "use server";

  const currency = formData.get("currency");
  const locale = formData.get("locale");

  const validCurrencies: Currency[] = ["EUR", "USD", "TND"];
  const validLocales = ["fr", "en", "ar-TN"];

  if (typeof currency !== "string" || !validCurrencies.includes(currency as Currency) || typeof locale !== "string" || !validLocales.includes(locale)) redirect("/app/settings?status=invalid");

  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { currency: currency as Currency, locale },
    });

    revalidatePath("/app/settings");
    revalidatePath("/app/dashboard");
    revalidatePath("/app", "layout");
  } catch {
    redirect("/app/settings?status=error");
  }
  redirect("/app/settings?status=saved");
}

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const session = await auth();
  if (!session?.user) redirect("/login");

  let dbUser: SettingsUser | null = null;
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
    error = "Impossible de charger les paramètres.";
  }

  if (!dbUser && !error) {
    redirect("/login");
  }

  return (
    <PageTransition>
      <StaggerContainer>
        <StaggerItem>
          <div className="mb-6">
            <h1 className="text-2xl font-bold font-display text-white">
              Paramètres
            </h1>
            <p className="text-sm text-brand-text-muted mt-1">
              Configurez vos préférences et options d&apos;affichage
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
            {status && <StaggerItem><p role="status" className={`rounded-lg border p-3 text-sm ${status === "saved" ? "border-brand-green/30 bg-brand-green/10 text-brand-green-light" : "border-red-500/30 bg-red-500/10 text-red-400"}`}>{status === "saved" ? "Préférences enregistrées." : status === "invalid" ? "La devise ou la langue sélectionnée est invalide." : "Impossible d’enregistrer les préférences."}</p></StaggerItem>}
            <StaggerItem>
              <Card>
                <CardHeader>
                  <CardTitle>Préférences</CardTitle>
                    <CardDescription>
                    Choisissez la langue et la devise utilisées dans votre espace
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form action={updateSettings} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="currency">Devise</Label>
                        <select
                          id="currency"
                          name="currency"
                          defaultValue={dbUser.currency}
                          className="flex h-10 w-full rounded-lg border border-brand-border bg-brand-dark px-3 py-2 text-sm text-white transition-colors focus:border-brand-green focus:outline-none focus:ring-1 focus:ring-brand-green/30"
                        >
                          {CURRENCY_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        <p className="text-xs text-brand-text-muted">Devise préférée du compte. Chaque forfait reste facturé dans sa devise d’origine.</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="locale">Langue</Label>
                        <select
                          id="locale"
                          name="locale"
                          defaultValue={dbUser.locale}
                          className="flex h-10 w-full rounded-lg border border-brand-border bg-brand-dark px-3 py-2 text-sm text-white transition-colors focus:border-brand-green focus:outline-none focus:ring-1 focus:ring-brand-green/30"
                        >
                          {LOCALE_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        <p className="text-xs text-brand-text-muted">Langue préférée enregistrée sur votre compte. L’interface est mise à jour.</p>
                      </div>
                    </div>

                    <CardFooter className="px-0 pt-2">
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 h-10 px-4 py-2 bg-brand-green hover:bg-brand-green-light text-white shadow-lg shadow-brand-green/20 active:scale-[0.97]"
                      >
                        Enregistrer les préférences
                      </button>
                    </CardFooter>
                  </form>
                </CardContent>
              </Card>
            </StaggerItem>

            <StaggerItem>
              <Card>
                <CardHeader><CardTitle>Apparence</CardTitle><CardDescription>Choisissez le mode d’affichage de SubTrack sur cet appareil.</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between gap-4 py-2">
                    <span className="text-sm text-brand-text-muted">Mode</span>
                    <ThemePicker />
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>

            <StaggerItem>
              <Card>
                <CardHeader><CardTitle>Sécurité du compte</CardTitle><CardDescription>Gérez vos informations de connexion et votre mot de passe.</CardDescription></CardHeader>
                <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 text-brand-green"/><div><p className="text-sm font-medium text-white">{dbUser.email}</p><p className="mt-1 text-xs text-brand-text-muted">Pour modifier votre mot de passe, ouvrez votre profil.</p></div></div>
                  <Link href="/app/profile#security" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-brand-border px-4 py-2 text-sm font-medium text-white transition-colors hover:border-brand-green/40 hover:bg-brand-dark"><KeyRound className="h-4 w-4"/>Changer le mot de passe</Link>
                </CardContent>
              </Card>
            </StaggerItem>
          </>
        )}
      </StaggerContainer>
    </PageTransition>
  );
}
