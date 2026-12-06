import { Metadata } from "next";
import Link from "next/link";
import { Button, Separator } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";
import {
  Shield,
  Zap,
  BarChart3,
  Bell,
  ArrowRight,
  Check,
  Star,
  Sparkles,
  CreditCard,
  Calendar,
  Headphones,
  Globe,
} from "lucide-react";
import { AnimatedDiv, StaggerContainer, StaggerItem } from "@/components/shared/animations";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { SocialLaunchCards } from "@/components/marketing/social-launch-cards";

export const metadata: Metadata = {
  title: "SubTrack — Gérez tous vos abonnements en un seul endroit",
  description: "Plateforme de gestion et vente d'abonnements numériques. Suivez, contrôlez et optimisez ChatGPT Plus, Claude Pro, Netflix et plus encore.",
};

const features = [
  { icon: <BarChart3 className="w-6 h-6" />, title: "Tableau de bord", desc: "Vue d'ensemble de vos dépenses avec graphiques détaillés." },
  { icon: <Bell className="w-6 h-6" />, title: "Rappels intelligents", desc: "Notifications 7, 3 et 1 jour avant chaque échéance." },
  { icon: <Calendar className="w-6 h-6" />, title: "Calendrier", desc: "Visualisez tous vos renouvellements dans un calendrier clair." },
  { icon: <CreditCard className="w-6 h-6" />, title: "Suivi des paiements", desc: "Historique complet et téléchargement des factures PDF." },
  { icon: <Headphones className="w-6 h-6" />, title: "Support intégré", desc: "Tickets de support avec suivi en temps réel." },
  { icon: <Globe className="w-6 h-6" />, title: "Multi-devises", desc: "EUR, USD, TND avec conversion automatique." },
];

const plans = [
  {
    name: "Gratuit",
    price: "0€",
    period: "/mois",
    desc: "Pour commencer",
    features: ["3 abonnements max", "Rappels email", "Support communautaire"],
    cta: "Commencer gratuitement",
    popular: false,
  },
  {
    name: "Pro",
    price: "9.99€",
    period: "/mois",
    desc: "Le plus populaire",
    features: ["Abonnements illimités", "Rappels avancés", "Support prioritaire", "Export PDF", "Multi-devises", "Analytiques"],
    cta: "Essayer Pro",
    popular: true,
  },
  {
    name: "Business",
    price: "29.99€",
    period: "/mois",
    desc: "Pour les équipes",
    features: ["Tout Pro inclus", "Gestion d'équipe", "API access", "SSO", "Support dédié", "SLA garanti"],
    cta: "Contacter les ventes",
    popular: false,
  },
];

const testimonials = [
  { name: "Marie D.", role: "Freelance", text: "SubTrack m'a permis d'économiser plus de 200€ par an en identifiant les abonnements oubliés.", rating: 5 },
  { name: "Thomas L.", role: "Entrepreneur", text: "Interface intuitive et notifications fiables. Je ne rate plus aucun renouvellement.", rating: 5 },
  { name: "Camille R.", role: "Designer", text: "La vue calendrier est super pratique. Je vois d'un coup d'œil toutes mes dépenses à venir.", rating: 5 },
];

const faqs = [
  { q: "Quels services sont supportés ?", a: "ChatGPT Plus/Pro, Claude Pro, Netflix, LinkedIn Premium et bien d'autres. Notre catalogue s'agrandit chaque mois." },
  { q: "Mes données sont-elles sécurisées ?", a: "Oui. Toutes les données sont chiffrées et stockées sur des serveurs sécurisés en Europe." },
  { q: "Puis-je annuler à tout moment ?", a: "Absolument. Vous pouvez annuler votre abonnement SubTrack en un clic, sans frais ni engagement." },
  { q: "Comment fonctionnent les rappels ?", a: "Vous recevez des notifications par email et push 7, 3 et 1 jour avant chaque renouvellement d'abonnement." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-brand-black text-white">
      {/* ─── Navbar ─────────────────────────── */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-green flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-xl">SubTrack</span>
            </Link>
            <div className="flex items-center gap-3">
              <LanguageSwitcher />
              <div className="hidden md:flex items-center gap-6">
                <ThemeToggle />
              <Link href="#features" className="text-sm text-brand-text-muted hover:text-white transition-colors">Fonctionnalités</Link>
              <Link href="#pricing" className="text-sm text-brand-text-muted hover:text-white transition-colors">Tarifs</Link>
              <Link href="/catalogue" className="text-sm text-brand-text-muted hover:text-white transition-colors">Catalogue</Link>
              <Link href="/login" className="text-sm text-brand-text-muted hover:text-white transition-colors">Connexion</Link>
              <Link href="/register"><Button size="sm">S&apos;inscrire</Button></Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* ─── Hero ───────────────────────────── */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-green/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <AnimatedDiv initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand-green/30 bg-brand-green/10 text-brand-green text-xs font-medium mb-6">
                <Sparkles className="w-3.5 h-3.5" /> Nouveau : support LinkedIn Premium & Claude Pro
              </div>
              <h1 className="text-5xl md:text-7xl font-display font-extrabold leading-[1.05] tracking-tight mb-6">
                Gérez vos abonnements
                <span className="block text-gradient-green">en toute sérénité</span>
              </h1>
              <p className="text-lg text-brand-text-muted max-w-xl mb-8 leading-relaxed">
                Centralisez, suivez et optimisez tous vos abonnements numériques. Évitez les oublis, maîtrisez vos dépenses.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/register">
                  <Button size="lg" className="gap-2">Commencer gratuitement <ArrowRight className="w-4 h-4" /></Button>
                </Link>
                <Link href="/catalogue"><Button variant="outline" size="lg">Voir le catalogue</Button></Link>
              </div>
            </AnimatedDiv>

            <AnimatedDiv
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="hidden lg:block"
            >
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-brand-green/20 to-brand-yellow/20 blur-3xl rounded-full" />
                <div className="relative glass rounded-2xl p-8 border border-brand-border">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl gradient-green flex items-center justify-center">
                      <Zap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">Abonnements actifs</p>
                      <p className="text-xs text-brand-text-muted">4 services</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {[
                      { name: "ChatGPT Plus", price: "20€", color: "bg-brand-green" },
                      { name: "Claude Pro", price: "20€", color: "bg-brand-yellow" },
                      { name: "Netflix Premium", price: "19.99€", color: "bg-red-500" },
                      { name: "LinkedIn Premium", price: "29.99€", color: "bg-blue-500" },
                    ].map((s) => (
                      <div key={s.name} className="flex items-center justify-between p-3 rounded-lg bg-brand-border/30 border border-brand-border/50">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${s.color}`} />
                          <span className="text-sm text-white">{s.name}</span>
                        </div>
                        <span className="text-sm font-medium text-white">{s.price}/mois</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 pt-4 border-t border-brand-border">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-brand-text-muted">Total mensuel</span>
                      <span className="text-xl font-bold font-display text-white">89.98€</span>
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedDiv>
          </div>
        </div>
      </section>

      {/* ─── Services ───────────────────────── */}
      <section id="catalogue" className="py-20 border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggerContainer>
            <StaggerItem>
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Services pris en charge</h2>
                <p className="text-brand-text-muted max-w-2xl mx-auto">Tous vos abonnements préférés, centralisés en un seul endroit.</p>
              </div>
            </StaggerItem>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {["ChatGPT Plus", "Claude Pro", "Netflix", "LinkedIn Premium"].map((s) => (
                <StaggerItem key={s}>
                  <div className="glass rounded-xl border border-brand-border p-6 text-center hover:border-brand-green/30 transition-all duration-200">
                    <div className="w-12 h-12 mx-auto rounded-xl bg-brand-dark flex items-center justify-center text-xl font-bold text-white mb-3 border border-brand-border">
                      {s[0]}
                    </div>
                    <p className="font-medium text-white text-sm">{s}</p>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </StaggerContainer>
          <div className="text-center mt-8">
            <Link href="/catalogue"><Button variant="outline">Voir tout le catalogue <ArrowRight className="w-4 h-4" /></Button></Link>
          </div>
        </div>
      </section>

      {/* ─── Features ───────────────────────── */}
      <section id="features" className="py-20 border-t border-brand-border bg-brand-dark/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggerContainer>
            <StaggerItem>
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Tout pour vos abonnements</h2>
                <p className="text-brand-text-muted max-w-2xl mx-auto">Des outils puissants pour reprendre le contrôle de vos dépenses numériques.</p>
              </div>
            </StaggerItem>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f, i) => (
                <StaggerItem key={i}>
                  <div className="glass rounded-xl border border-brand-border p-6 hover:border-brand-green/30 transition-all duration-200 group">
                    <div className="w-12 h-12 rounded-xl bg-brand-green/10 border border-brand-green/20 flex items-center justify-center text-brand-green mb-4 group-hover:bg-brand-green group-hover:text-white transition-all duration-200">
                      {f.icon}
                    </div>
                    <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                    <p className="text-sm text-brand-text-muted">{f.desc}</p>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </StaggerContainer>
        </div>
      </section>

      {/* ─── Pricing ────────────────────────── */}
      <section id="pricing" className="py-20 border-t border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggerContainer>
            <StaggerItem>
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Tarifs simples et transparents</h2>
                <p className="text-brand-text-muted">Commencez gratuitement, évoluez selon vos besoins.</p>
              </div>
            </StaggerItem>
            <div className="grid md:grid-cols-3 gap-6">
              {plans.map((plan, i) => (
                <StaggerItem key={i}>
                  <div className={cn(
                    "relative rounded-2xl border p-8 transition-all duration-200",
                    plan.popular ? "border-brand-green bg-brand-green/5 shadow-xl shadow-brand-green/10 scale-105" : "border-brand-border bg-brand-dark hover:border-brand-green/30"
                  )}>
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <span className="bg-brand-green text-white text-xs font-bold px-4 py-1 rounded-full">Le plus populaire</span>
                      </div>
                    )}
                    <h3 className="text-xl font-display font-bold text-white mb-1">{plan.name}</h3>
                    <p className="text-sm text-brand-text-muted mb-6">{plan.desc}</p>
                    <div className="mb-6">
                      <span className="text-4xl font-bold text-white">{plan.price}</span>
                      <span className="text-brand-text-muted">{plan.period}</span>
                    </div>
                    <ul className="space-y-3 mb-8">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm text-brand-text-muted">
                          <Check className="w-4 h-4 text-brand-green shrink-0" /> {f}
                        </li>
                      ))}
                    </ul>
                    <Link href="/register">
                      <Button variant={plan.popular ? "default" : "outline"} className="w-full">{plan.cta}</Button>
                    </Link>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </StaggerContainer>
        </div>
      </section>

      {/* ─── Testimonials ───────────────────── */}
      <section className="py-20 border-t border-brand-border bg-brand-dark/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggerContainer>
            <StaggerItem>
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Ils nous font confiance</h2>
              </div>
            </StaggerItem>
            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                <StaggerItem key={i}>
                  <div className="glass rounded-xl border border-brand-border p-6">
                    <div className="flex gap-1 mb-3">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star key={j} className="w-4 h-4 text-brand-yellow fill-brand-yellow" />
                      ))}
                    </div>
                    <p className="text-sm text-brand-text-muted mb-4">&quot;{t.text}&quot;</p>
                    <p className="font-medium text-white text-sm">{t.name}</p>
                    <p className="text-xs text-brand-text-muted">{t.role}</p>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </StaggerContainer>
        </div>
      </section>

      {/* ─── FAQ ────────────────────────────── */}
      <section id="faq" className="py-20 border-t border-brand-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggerContainer>
            <StaggerItem>
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Questions fréquentes</h2>
              </div>
            </StaggerItem>
            {faqs.map((faq, i) => (
              <StaggerItem key={i}>
                <div className="glass rounded-xl border border-brand-border p-6 mb-4">
                  <h3 className="font-semibold text-white mb-2">{faq.q}</h3>
                  <p className="text-sm text-brand-text-muted">{faq.a}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ─── CTA ────────────────────────────── */}
      <section className="py-20 border-t border-brand-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-6">Prêt à reprendre le contrôle ?</h2>
          <p className="text-brand-text-muted mb-8 max-w-xl mx-auto">Rejoignez des milliers d&apos;utilisateurs qui ont simplifié la gestion de leurs abonnements.</p>
          <Link href="/register"><Button size="lg" className="gap-2">Commencer maintenant <ArrowRight className="w-5 h-5" /></Button></Link>
        </div>
      </section>

      <SocialLaunchCards />

      {/* ─── Footer ─────────────────────────── */}
      <footer className="border-t border-brand-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div>
              <h4 className="font-semibold text-white mb-3">Produit</h4>
              <ul className="space-y-2">
                <li><Link href="/catalogue" className="text-sm text-brand-text-muted hover:text-white">Catalogue</Link></li>
                <li><Link href="#pricing" className="text-sm text-brand-text-muted hover:text-white">Tarifs</Link></li>
                <li><Link href="#features" className="text-sm text-brand-text-muted hover:text-white">Fonctionnalités</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Entreprise</h4>
              <ul className="space-y-2">
                <li><Link href="/about" className="text-sm text-brand-text-muted hover:text-white">À propos</Link></li>
                <li><Link href="/faq" className="text-sm text-brand-text-muted hover:text-white">Centre d’aide</Link></li>
                <li><Link href="/catalogue" className="text-sm text-brand-text-muted hover:text-white">Nos services</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Support</h4>
              <ul className="space-y-2">
                <li><Link href="/faq" className="text-sm text-brand-text-muted hover:text-white">FAQ</Link></li>
                <li><a href="mailto:support@subtrack.app" className="text-sm text-brand-text-muted hover:text-white">Contact</a></li>
                <li><Link href="/faq" className="text-sm text-brand-text-muted hover:text-white">Questions fréquentes</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Légal</h4>
              <ul className="space-y-2">
                <li><Link href="/legal#privacy" className="text-sm text-brand-text-muted hover:text-white">Confidentialité</Link></li>
                <li><Link href="/legal#terms" className="text-sm text-brand-text-muted hover:text-white">CGU</Link></li>
                <li><Link href="/legal#publisher" className="text-sm text-brand-text-muted hover:text-white">Mentions légales</Link></li>
              </ul>
            </div>
          </div>
          <Separator className="mb-8" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded gradient-green flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-sm">SubTrack</span>
            </div>
            <p className="text-xs text-brand-text-muted">© {new Date().getFullYear()} SubTrack.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
