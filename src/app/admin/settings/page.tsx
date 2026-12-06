"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { PageTransition } from "@/components/shared/animations";
import { Save, RefreshCw } from "lucide-react";
import { ThemePicker } from "@/components/app/theme-picker";
import { changeAdminPassword } from "./actions";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);

  useEffect(() => {
    const passwordStatus = new URLSearchParams(window.location.search).get("password");
    if (passwordStatus) setPasswordMessage(passwordStatus);
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) {
          setSettings(data.settings);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleChange = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      if (!res.ok) throw new Error("Failed");
      setMessage({ type: "success", text: "Paramètres enregistrés avec succès." });
    } catch {
      setMessage({ type: "error", text: "Erreur lors de l'enregistrement." });
    }
    setSaving(false);
    setTimeout(() => setMessage(null), 4000);
  };

  if (loading) {
    return (
      <PageTransition>
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="w-8 h-8 text-brand-yellow animate-spin" />
        </div>
      </PageTransition>
    );
  }

  const generalFields = [
    { key: "app_name", label: "Nom de l'application", type: "text" },
    { key: "support_email", label: "Email de support", type: "email" },
  ];

  const selectFields = [
    { key: "default_currency", label: "Devise par défaut", options: [{ value: "EUR", label: "Euro (EUR)" }, { value: "USD", label: "Dollar américain (USD)" }, { value: "TND", label: "Dinar tunisien (TND)" }] },
    { key: "default_locale", label: "Langue par défaut", options: [{ value: "fr", label: "Français" }, { value: "en", label: "English" }, { value: "ar-TN", label: "العربية التونسية (تونسي)" }] },
    { key: "notification_email_enabled", label: "Notifications par e-mail", options: [{ value: "true", label: "Activées" }, { value: "false", label: "Désactivées" }] },
    { key: "renewal_reminder_enabled", label: "Rappels de renouvellement", options: [{ value: "true", label: "Activés" }, { value: "false", label: "Désactivés" }] },
    { key: "reminder_days_before", label: "Rappel avant échéance", options: [{ value: "1", label: "1 jour avant" }, { value: "3", label: "3 jours avant" }, { value: "7", label: "7 jours avant" }] },
  ];

  return (
    <PageTransition>
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-white mb-1">Paramètres globaux</h1>
        <p className="text-sm text-brand-text-muted">Gérez les paramètres de la plateforme.</p>
      </div>

      {message && (
        <div
          className={`mb-6 p-4 rounded-lg border ${
            message.type === "success"
              ? "bg-brand-green/10 border-brand-green/30 text-brand-green-light"
              : "bg-red-500/10 border-red-500/30 text-red-400"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="max-w-2xl space-y-6">
        {/* App info */}
        <Card>
          <CardHeader><CardTitle>Général</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {generalFields.map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-medium text-white mb-1.5">{field.label}</label>
                <input
                  type={field.type}
                  value={settings[field.key] || ""}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  className="h-10 w-full rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white placeholder:text-brand-text-muted focus:border-brand-green focus:outline-none focus:ring-1 focus:ring-brand-green/30"
                />
              </div>
            ))}
            {selectFields.slice(0, 2).map((field) => (
              <div key={field.key}>
                <label htmlFor={field.key} className="mb-1.5 block text-sm font-medium text-white">{field.label}</label>
                <select id={field.key} value={settings[field.key] || field.options[0]!.value} onChange={(e) => handleChange(field.key, e.target.value)} className="h-10 w-full rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none focus:ring-1 focus:ring-brand-green/30">
                  {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Apparence de cet appareil</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-brand-text-muted">Choisissez le mode clair ou sombre pour votre session.</p>
            <ThemePicker />
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {selectFields.slice(2).map((field) => (
              <div key={field.key}>
                <label htmlFor={field.key} className="mb-1.5 block text-sm font-medium text-white">{field.label}</label>
                <select id={field.key} value={settings[field.key] || field.options[0]!.value} onChange={(e) => handleChange(field.key, e.target.value)} className="h-10 w-full rounded-lg border border-brand-border bg-brand-dark px-3 text-sm text-white focus:border-brand-green focus:outline-none focus:ring-1 focus:ring-brand-green/30">
                  {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Sécurité du compte</CardTitle></CardHeader>
          <CardContent>
            {passwordMessage && <p role="alert" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{passwordMessage === "incorrect" ? "Le mot de passe actuel est incorrect." : "Vérifiez les mots de passe. Le nouveau mot de passe doit contenir au moins 12 caractères et les deux saisies doivent correspondre."}</p>}
            <form action={changeAdminPassword} className="space-y-4">
              <label className="block text-sm font-medium text-white">Mot de passe actuel<input name="currentPassword" type="password" required maxLength={128} autoComplete="current-password" className="mt-1.5 h-10 w-full rounded-lg border border-brand-border bg-brand-dark px-3 text-sm"/></label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-white">Nouveau mot de passe<input name="newPassword" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className="mt-1.5 h-10 w-full rounded-lg border border-brand-border bg-brand-dark px-3 text-sm"/><span className="mt-1 block text-xs text-brand-text-muted">12 caractères minimum</span></label>
                <label className="block text-sm font-medium text-white">Confirmer le nouveau mot de passe<input name="confirmPassword" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className="mt-1.5 h-10 w-full rounded-lg border border-brand-border bg-brand-dark px-3 text-sm"/></label>
              </div>
              <button className="h-10 rounded-lg bg-brand-yellow px-4 text-sm font-semibold text-black hover:bg-brand-yellow/90">Changer le mot de passe</button>
            </form>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 h-10 px-6 rounded-lg bg-brand-yellow text-black text-sm font-semibold hover:bg-brand-yellow/90 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Enregistrement..." : "Enregistrer les paramètres"}
          </button>
        </div>
      </div>
    </PageTransition>
  );
}
