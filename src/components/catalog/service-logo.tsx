"use client";

import Image from "next/image";
import { useState } from "react";

export function ServiceLogo({ src, name, size = 48 }: { src: string | null | undefined; name: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const frame = "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-brand-border bg-brand-dark text-white";

  if (src && !failed) {
    return <span className={frame} style={{ width: size, height: size }}><Image src={src} alt={`Logo ${name}`} width={size} height={size} unoptimized className="h-full w-full object-contain p-1" onError={() => setFailed(true)} /></span>;
  }

  return <span aria-label={`Logo ${name}`} className={`${frame} font-bold`} style={{ width: size, height: size, fontSize: Math.max(16, Math.round(size * 0.42)) }}>{name.charAt(0).toUpperCase()}</span>;
}
