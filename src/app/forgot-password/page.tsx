import Link from "next/link";
import { ForgotPasswordForm } from "./forgot-form";
import { UiverseBackLink } from "@/components/ui/uiverse-back-link";

export default function ForgotPasswordPage() {
  return <main className="flex min-h-screen items-center justify-center bg-brand-black px-4"><section className="w-full max-w-md rounded-2xl border border-brand-border bg-brand-dark p-8"><Link href="/" className="text-sm text-brand-green">SubTrack</Link><h1 className="mt-6 text-2xl font-display font-bold text-white">Mot de passe oublié</h1><p className="mt-2 text-sm text-brand-text-muted">Saisissez l’adresse associée à votre compte. Si elle existe, vous recevrez un lien de réinitialisation.</p><ForgotPasswordForm/><div className="mt-5"><UiverseBackLink href="/login">Retour à la connexion</UiverseBackLink></div></section></main>;
}
