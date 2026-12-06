"use client";

import * as React from "react";
import { createSupportTicket, type SupportFormState } from "./actions";

export function SupportTicketForm() {
  const [state, formAction] = React.useActionState<SupportFormState, FormData>(createSupportTicket, {});
  const [isSuccess, setIsSuccess] = React.useState(false);

  React.useEffect(() => {
    if (state.success) setIsSuccess(true);
  }, [state.success]);

  if (isSuccess) {
    return (
      <div className="bg-brand-green/10 border border-brand-green/30 rounded-xl p-4 text-center">
        <svg className="w-8 h-8 text-brand-green mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        <p className="text-brand-green-light font-medium">Ticket créé avec succès</p>
        <p className="text-sm text-brand-text-muted mt-1">Notre équipe vous répondra sous 24h.</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="subject" className="block text-sm font-medium text-white mb-1.5">
          Sujet <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          id="subject"
          name="subject"
          required
          placeholder="Décrivez votre problème en quelques mots"
          className="flex h-10 w-full rounded-lg border border-brand-border bg-brand-dark px-3 py-2 text-sm text-white placeholder:text-brand-text-muted transition-colors duration-150 focus:border-brand-green focus:outline-none focus:ring-1 focus:ring-brand-green/30"
        />
      </div>

      <div>
        <label htmlFor="priority" className="block text-sm font-medium text-white mb-1.5">
          Priorité
        </label>
        <select
          id="priority"
          name="priority"
          className="flex h-10 w-full rounded-lg border border-brand-border bg-brand-dark px-3 py-2 text-sm text-white transition-colors duration-150 focus:border-brand-green focus:outline-none focus:ring-1 focus:ring-brand-green/30"
        >
          <option value="LOW">Basse</option>
          <option value="MEDIUM">Moyenne</option>
          <option value="HIGH">Haute</option>
          <option value="URGENT">Urgente</option>
        </select>
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium text-white mb-1.5">
          Message <span className="text-red-400">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder="Décrivez votre demande en détail..."
          className="flex min-h-[120px] w-full rounded-lg border border-brand-border bg-brand-dark px-3 py-2 text-sm text-white placeholder:text-brand-text-muted transition-colors duration-150 focus:border-brand-green focus:outline-none focus:ring-1 focus:ring-brand-green/30"
        />
      </div>

      {state.error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-sm text-red-400">
          {state.error}
        </div>
      )}

      <button
        type="submit"
        className="w-full h-10 rounded-lg bg-brand-green text-black font-medium text-sm hover:bg-brand-green/90 transition-colors"
      >
        Envoyer le ticket
      </button>
    </form>
  );
}
