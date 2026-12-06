/* From Uiverse.io by vinodjangid07 - https://uiverse.io/vinodjangid07/smart-emu-83
 * MIT License, Copyright (c) vinodjangid07 (Vinod Jangid)
 */
"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface ConfirmSubmitButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  confirmation: string;
  children: ReactNode;
}

export function ConfirmSubmitButton({ confirmation, children, onClick, ...props }: ConfirmSubmitButtonProps) {
  return (
    <button
      {...props}
      className={cn("uiverse-delete-button", props.className)}
      type={props.type ?? "submit"}
      aria-label="Supprimer"
      title="Supprimer"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !window.confirm(confirmation)) event.preventDefault();
      }}
    >
      <svg viewBox="0 0 448 512" aria-hidden="true"><path d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32S433.7 32 416 32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z" /></svg>
      <span className="uiverse-delete-button__label">{children}</span>
    </button>
  );
}
