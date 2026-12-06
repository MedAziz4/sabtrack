"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/primitives";
import { motion } from "framer-motion";
import { Shield, Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/primitives";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { UiverseBackLink } from "@/components/ui/uiverse-back-link";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedCallback = searchParams.get("callbackUrl");
  const callbackUrl = requestedCallback?.startsWith("/") && !requestedCallback.startsWith("//")
    ? requestedCallback
    : "/app/dashboard";
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const statusMessage = searchParams.get("registered") === "1"
    ? "Votre compte est créé. Connectez-vous pour continuer."
    : searchParams.get("verified") === "success"
      ? "Votre adresse e-mail est vérifiée. Vous pouvez vous connecter."
      : searchParams.get("password") === "reset"
        ? "Votre mot de passe a été réinitialisé. Connectez-vous avec le nouveau mot de passe."
        : "";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await signIn("credentials", {
        email: fd.get("email") as string,
        password: fd.get("password") as string,
        redirect: false,
      });
      if (res?.error) {
        setError("Email ou mot de passe incorrect.");
      } else if (res?.ok) {
        router.push(callbackUrl);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function googleSignIn() {
    signIn("google", { callbackUrl });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-black px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="mb-4 flex items-center justify-between gap-3">
          <UiverseBackLink href="/">Retour à l’accueil</UiverseBackLink>
          <LanguageSwitcher />
        </div>
        <section className="auth-form-card">
          <div className="auth-glow-blob auth-glow-blob--orange" aria-hidden="true" />
          <div className="auth-glow-blob auth-glow-blob--purple" aria-hidden="true" />
          <div className="auth-form-overlay" aria-hidden="true" />
          <div className="auth-form-content">
          <header className="auth-form-header">
            <Link href="/" className="mb-4 inline-flex items-center justify-center" aria-label="SubTrack, accueil">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-green"><Shield className="h-6 w-6 text-white" /></div>
            </Link>
            <div className="auth-decorative-dot" aria-hidden="true" />
            <h1 className="auth-form-title">Connexion</h1>
            <p className="auth-form-subtitle">Content de vous revoir !</p>
          </header>
          {statusMessage && <div role="status" className="mb-5 rounded-lg border border-brand-green/30 bg-brand-green/10 p-3 text-sm text-brand-green-light">{statusMessage}</div>}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-6">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && <button onClick={googleSignIn} className="auth-secondary-button mb-6 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm">
            <svg viewBox="0 0 24 24" className="w-5 h-5"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.03 2.53-2.16 3.31v2.77h3.49c2.04-1.88 3.23-4.64 3.23-7.91z" /><path fill="currentColor" d="M12 23c2.97 0 5.46-1 7.28-2.69l-3.49-2.77c-.99.66-2.26 1.06-3.79 1.06-2.91 0-5.37-1.96-6.25-4.63H2.18v2.84C3.99 20.53 7.67 23 12 23z" /><path fill="currentColor" d="M5.75 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.72-.62z" /><path fill="currentColor" d="M12 5.38c1.64 0 3.11.56 4.27 1.67l3.2-3.2C17.45 2.09 14.97 1 12 1 7.67 1 3.99 3.47 2.18 7.07l3.57 2.84c.88-2.67 3.34-4.53 6.25-4.53z" /></svg>
            Continuer avec Google
          </button>}

          {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-brand-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-brand-dark px-2 text-brand-text-muted">ou</span>
            </div>
          </div>}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-brand-text mb-1.5 block">Email</label>
              <Input className="auth-input" name="email" type="email" placeholder="vous@exemple.com" required />
            </div>
            <div>
              <label className="text-sm font-medium text-brand-text mb-1.5 block">Mot de passe</label>
              <div className="relative">
                <Input className="auth-input pr-11" name="password" type={showPassword ? "text" : "password"} placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="auth-inline-button absolute right-3 top-1/2 -translate-y-1/2 text-brand-text-muted">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded border-brand-border bg-brand-dark" />
                <span className="text-xs text-brand-text-muted">Se souvenir de moi</span>
              </label>
              <Link href="/forgot-password" className="text-xs text-brand-green hover:text-brand-green-light">Mot de passe oublié ?</Link>
            </div>
            <Button type="submit" className="auth-submit w-full" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 animate-spin" />} Se connecter
            </Button>
          </form>

          <p className="text-center text-sm text-brand-text-muted mt-6">
            Pas encore de compte ? <Link href="/register" className="text-brand-green hover:text-brand-green-light font-medium">S&apos;inscrire</Link>
          </p>
          </div>
        </section>
      </motion.div>
    </div>
  );
}
