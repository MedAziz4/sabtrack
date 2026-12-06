/* From Uiverse.io by pathikcomp - https://uiverse.io/pathikcomp/brave-pig-89
 * MIT License, Copyright (c) pathikcomp (pathik)
 * From Uiverse.io by Smit-Prajapati - https://uiverse.io/Smit-Prajapati/smart-liger-5
 * MIT License, Copyright (c) Smit-Prajapati (Smit Prajapati)
 */
import Link from "next/link";
import { Code2, Instagram, MessageCircle, Music2, Shield, Twitter, Youtube, ChevronDown } from "lucide-react";

const upcomingSocials = [
  { name: "YouTube", Icon: Youtube, color: "#f61c0d" },
  { name: "TikTok", Icon: Music2, color: "#111827" },
  { name: "Discord", Icon: MessageCircle, color: "#5865f2" },
  { name: "CodePen", Icon: Code2, color: "#111827" },
];

export function SocialLaunchCards() {
  return (
    <section className="social-launch-section border-t border-brand-border py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-sm font-semibold uppercase tracking-[.18em] text-brand-green-light">La communauté SubTrack</p>
          <h2 className="mt-3 text-3xl font-display font-bold text-white md:text-4xl">Restons connectés</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-brand-text-muted">Nos espaces sociaux arrivent bientôt. Les liens officiels seront ajoutés ici dès leur ouverture.</p>
        </div>

        <div className="flex flex-col items-center justify-center gap-12 lg:flex-row lg:gap-20">
          <div className="social-follow-card" aria-label="Réseaux sociaux à venir">
            {upcomingSocials.map(({ name, Icon, color }) => (
              <div key={name} className="social-follow-item" aria-label={`${name}, bientôt disponible`}>
                <span className="social-follow-name">{name}</span>
                <span className="social-follow-status">Bientôt</span>
                <Icon aria-hidden="true" style={{ color }} />
              </div>
            ))}
          </div>

          <div className="social-3d-parent">
            <article className="social-3d-card">
              <div className="social-3d-logo" aria-hidden="true">
                <span className="social-3d-circle social-3d-circle1" />
                <span className="social-3d-circle social-3d-circle2" />
                <span className="social-3d-circle social-3d-circle3" />
                <span className="social-3d-circle social-3d-circle4" />
                <span className="social-3d-circle social-3d-circle5"><Shield className="social-3d-shield" /></span>
              </div>
              <div className="social-3d-glass" aria-hidden="true" />
              <div className="social-3d-content">
                <span className="social-3d-title">SubTrack, partout avec vous</span>
                <span className="social-3d-text">Conseils, nouveautés et astuces pour mieux gérer vos abonnements.</span>
              </div>
              <div className="social-3d-bottom">
                <div className="social-3d-networks" aria-label="Comptes sociaux bientôt disponibles">
                  <span className="social-3d-network" title="Instagram bientôt disponible"><Instagram aria-hidden="true" /></span>
                  <span className="social-3d-network" title="X bientôt disponible"><Twitter aria-hidden="true" /></span>
                  <span className="social-3d-network" title="Discord bientôt disponible"><MessageCircle aria-hidden="true" /></span>
                </div>
                <Link href="/catalogue" className="social-3d-more">Voir le catalogue <ChevronDown aria-hidden="true" /></Link>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
