/* From Uiverse.io by dovatgabriel - https://uiverse.io/dovatgabriel/slippery-owl-85
 * MIT License, Copyright (c) dovatgabriel (Gabriel)
 */
import type { AnchorHTMLAttributes, ReactNode } from "react";

export function UiverseDownloadLink({ children = "Télécharger", className = "", ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { children?: ReactNode }) {
  return <a {...props} className={`uiverse-download ${className}`}>{children}</a>;
}
