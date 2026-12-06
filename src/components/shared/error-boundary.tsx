"use client";

import { Component, ReactNode } from "react";
import { Shield, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/primitives";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: { componentStack: string }) {
    console.error("SubTrack Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="min-h-screen flex items-center justify-center bg-brand-black px-4">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-6">
              <Shield className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-2xl font-display font-bold text-white mb-2">Une erreur est survenue</h2>
            <p className="text-sm text-brand-text-muted mb-6">
              Quelque chose s&apos;est mal passé. Veuillez réessayer ou contacter le support.
            </p>
            <Button onClick={() => this.setState({ hasError: false })} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Réessayer
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
