import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Questions fréquentes", description: "Réponses aux questions sur le compte, les rappels et les paiements de démonstration SubTrack." };

const questions: [string, string][] = [
  ["Les paiements sont-ils réels ?", "Non. Les souscriptions et renouvellements de cette version sont simulés. Aucun moyen de paiement n’est collecté ni débité."],
  ["Comment recevoir un rappel ?", "Les rappels sont créés 7, 3 et 1 jour avant une échéance par la tâche planifiée /api/cron/reminders. L’envoi par e-mail nécessite une clé Resend configurée."],
  ["Comment changer mon mot de passe ?", "Connectez-vous, ouvrez Mon profil et utilisez le formulaire de changement de mot de passe. Vous serez déconnecté des autres sessions."],
  ["Comment supprimer mon compte ?", "Dans Mon profil, saisissez SUPPRIMER dans la section de suppression. Les données personnelles sont anonymisées; les factures restent conservées dans l’historique."],
  ["Puis-je utiliser les services proposés avec mon compte SubTrack ?", "SubTrack ne fournit pas d’accès aux comptes des services tiers. Le catalogue est un exemple d’interface et n’implique aucune affiliation."],
];

export default function FAQPage() {
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-16"><Link href="/" className="text-sm text-brand-green-light">← Accueil</Link><h1 className="mt-10 text-4xl font-display font-bold text-white">Questions fréquentes</h1><div className="mt-8 space-y-4">{questions.map(([question, answer]) => <section key={question} className="rounded-xl border border-brand-border bg-brand-dark p-5"><h2 className="font-semibold text-white">{question}</h2><p className="mt-2 leading-7 text-brand-text-muted">{answer}</p></section>)}</div><p className="mt-8 text-sm text-brand-text-muted">Besoin d’aide ? Écrivez à <a className="text-brand-green-light" href="mailto:support@subtrack.app">support@subtrack.app</a>.</p></main>;
}
