import { Shield } from "lucide-react";

export function PageLoading({ label = "Chargement de votre espace" }: { label?: string }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-brand-black px-4" aria-label={label}>
      <div className="loading-glow pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-green/10 blur-3xl" />
      <section className="relative w-full max-w-sm text-center" role="status" aria-live="polite">
        <div className="loading-logo mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl gradient-green shadow-lg shadow-brand-green/20">
          <Shield className="h-8 w-8 text-white" aria-hidden="true" />
        </div>
        <p className="mb-8 font-display text-lg font-semibold text-white">SubTrack</p>
        <p className="mb-4 text-sm text-brand-text-muted">{label}…</p>
        <div className="space-y-3" aria-hidden="true">
          <div className="shimmer h-3 w-full rounded-full bg-brand-dark" />
          <div className="shimmer mx-auto h-3 w-4/5 rounded-full bg-brand-dark" />
          <div className="shimmer mx-auto mt-6 h-1 w-24 rounded-full bg-brand-green/30" />
        </div>
      </section>
    </main>
  );
}
