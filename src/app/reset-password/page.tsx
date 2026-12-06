import Link from "next/link";
import { resetPassword } from "./actions";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <main className="flex min-h-screen items-center justify-center bg-brand-black px-4"><section className="w-full max-w-md rounded-2xl border border-brand-border bg-brand-dark p-8"><Link href="/" className="text-sm text-brand-green">SubTrack</Link><h1 className="mt-6 text-2xl font-display font-bold text-white">Nouveau mot de passe</h1>{token ? <form action={resetPassword} className="mt-6 space-y-4"><input type="hidden" name="token" value={token}/><label className="block text-sm text-white" htmlFor="password">Mot de passe (8 caractères minimum)</label><input id="password" name="password" type="password" minLength={8} maxLength={128} required autoComplete="new-password" className="h-11 w-full rounded-lg border border-brand-border bg-brand-black px-3 text-white"/><button className="w-full rounded-lg bg-brand-green px-4 py-3 font-medium text-white">Réinitialiser</button></form> : <p className="mt-3 text-sm text-red-400">Lien manquant ou invalide. Demandez-en un nouveau.</p>}<Link href="/forgot-password" className="mt-5 inline-block text-sm text-brand-text-muted hover:text-white">Demander un autre lien</Link></section></main>;
}
