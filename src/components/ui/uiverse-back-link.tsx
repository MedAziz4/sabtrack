/* From Uiverse.io by AKAspidey01 - https://uiverse.io/AKAspidey01/orange-donkey-78
 * MIT License, Copyright (c) AKAspidey01 (Sai Ganesh)
 */
import Link from "next/link";

export function UiverseBackLink({ href, children = "Retour", className = "" }: {
  href: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={`uiverse-back ${className}`}>
      <span className="uiverse-back__icon" aria-hidden="true">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" height="25" width="25">
          <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="currentColor" />
          <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="currentColor" />
        </svg>
      </span>
      <span className="uiverse-back__label">{children}</span>
    </Link>
  );
}
