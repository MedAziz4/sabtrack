"use client";
import { useActionState } from "react";
import { requestPasswordReset } from "./actions";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, null);
  return <form action={action} className="mt-6 space-y-4"><label className="block text-sm text-white" htmlFor="email">Adresse e-mail</label><input id="email" name="email" type="email" required maxLength={254} className="h-11 w-full rounded-lg border border-brand-border bg-brand-black px-3 text-white"/><button disabled={pending} className="w-full rounded-lg bg-brand-green px-4 py-3 font-medium text-white disabled:opacity-50">{pending ? "Envoi…" : "Envoyer le lien"}</button>{state?.message && <p role="status" className="text-sm text-brand-green-light">{state.message}</p>}</form>;
}
