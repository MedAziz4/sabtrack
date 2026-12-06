"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button, Input } from "@/components/ui/primitives";
import { motion } from "framer-motion";
import { Shield, Loader2, AlertCircle } from "lucide-react";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { UiverseBackLink } from "@/components/ui/uiverse-back-link";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [accountCreated, setAccountCreated] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const email = (fd.get("email") as string).trim().toLowerCase();
    const password = fd.get("password") as string;
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fd.get("name"), email, password, locale: window.localStorage.getItem("subtrack-locale") ?? "fr" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors de l’inscription.");

      setAccountCreated(true);
      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.ok) {
        router.replace("/app/dashboard");
        router.refresh();
      } else {
        setError("Votre compte est créé. Connectez-vous pour continuer.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Impossible de terminer l’inscription. Vérifiez votre connexion puis réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-black px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="mb-4 flex items-center justify-between gap-3"><UiverseBackLink href="/">Retour à l’accueil</UiverseBackLink><LanguageSwitcher /></div>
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
            <h1 className="auth-form-title">Créer un compte</h1>
            <p className="auth-form-subtitle">Rejoignez SubTrack gratuitement</p>
          </header>
          {error && <div className={`flex items-start gap-2 p-3 rounded-lg text-sm mb-6 ${accountCreated ? "bg-brand-green/10 border border-brand-green/30 text-brand-green-light" : "bg-red-500/10 border border-red-500/30 text-red-400"}`}><AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {error}</div>}
          {accountCreated ? (
            <Link href="/login" className="auth-submit auth-submit-link">Aller à la connexion</Link>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <div><label className="text-sm font-medium text-brand-text mb-1.5 block">Nom complet</label><Input className="auth-input" name="name" placeholder="Jean Dupont" required /></div>
              <div><label className="text-sm font-medium text-brand-text mb-1.5 block">Email</label><Input className="auth-input" name="email" type="email" placeholder="vous@exemple.com" required /></div>
              <div><label className="text-sm font-medium text-brand-text mb-1.5 block">Mot de passe</label><Input className="auth-input" name="password" type="password" placeholder="••••••••" required minLength={8} /><p className="text-xs text-brand-text-muted mt-1">Minimum 8 caractères</p></div>
              <Button type="submit" className="auth-submit w-full" disabled={loading}>{loading && <Loader2 className="w-4 h-4 animate-spin" />} Créer mon compte</Button>
            </form>
          )}
          {!accountCreated && <p className="text-center text-sm text-brand-text-muted mt-6">Déjà un compte ? <Link href="/login" className="text-brand-green hover:text-brand-green-light font-medium">Se connecter</Link></p>}
          </div>
        </section>
      </motion.div>
    </div>
  );
}
