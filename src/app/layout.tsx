import type { Metadata } from "next";
import Script from "next/script";
import "../styles/globals.css";
import { LocaleRuntime } from "@/components/shared/locale-runtime";

export const metadata: Metadata = {
  title: { default: "SubTrack", template: "%s | SubTrack" },
  description: "Plateforme de gestion et vente d'abonnements numériques",
  keywords: ["abonnements", "gestion", "SaaS", "ChatGPT", "Netflix"],
  authors: [{ name: "SubTrack" }],
  openGraph: {
    title: "SubTrack",
    description: "Gérez tous vos abonnements en un seul endroit",
    type: "website",
  },
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head><Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem('subtrack-theme')==='light')document.documentElement.classList.add('light')}catch{}` }} /></head>
      <body className="font-sans antialiased">
        <LocaleRuntime />
        {children}
      </body>
    </html>
  );
}
