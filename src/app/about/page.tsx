import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "À propos", description: "Découvrez SubTrack et sa façon de suivre vos abonnements numériques." };

export default function AboutPage() {
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-16"><Link href="/" className="text-sm text-brand-green-light">← Accueil</Link><p className="mt-10 text-sm font-semibold uppercase tracking-widest text-brand-green-light">SubTrack</p><h1 className="mt-3 text-4xl font-display font-bold text-white">Vos abonnements, au même endroit.</h1><p className="mt-5 text-lg leading-8 text-brand-text-muted">SubTrack est une plateforme de démonstration conçue pour centraliser le suivi des abonnements numériques, leurs échéances, leurs factures et les demandes d’assistance.</p><p className="mt-4 leading-7 text-brand-text-muted">Le catalogue et les paiements affichés dans cette version sont simulés. SubTrack n’est affilié à aucun des services mentionnés dans le catalogue.</p><Link href="/catalogue" className="mt-8 inline-flex rounded-lg bg-brand-green px-4 py-3 font-semibold text-white">Découvrir le catalogue</Link></main>;
}
