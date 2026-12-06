"use client";

import { Shield } from "lucide-react";
import { UiverseBackLink } from "@/components/ui/uiverse-back-link";
import { UiverseHistoryBackButton } from "@/components/ui/uiverse-history-back-button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-black px-4">
      <div className="relative max-w-md text-center">
        <div className="error-orbit" aria-hidden="true"><span /><span /></div>
        <div className="error-float mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl gradient-green">
          <Shield className="w-10 h-10 text-white" />
        </div>
        <h1 className="error-number mb-4 font-display text-6xl font-bold text-white">404</h1>
        <h2 className="text-2xl font-display font-bold text-white mb-2">Page introuvable</h2>
        <p className="text-brand-text-muted mb-8">
          Désolé, la page que vous cherchez n&apos;existe pas ou a été déplacée.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <UiverseBackLink href="/">Retour à l&apos;accueil</UiverseBackLink>
          <UiverseHistoryBackButton />
        </div>
      </div>
    </div>
  );
}
