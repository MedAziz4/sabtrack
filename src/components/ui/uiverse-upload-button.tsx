/* From Uiverse.io by AkashKobal - https://uiverse.io/AkashKobal/blue-octopus-30
 * MIT License, Copyright (c) AkashKobal (AKASH KOBAL)
 */
"use client";

import { useId, useRef, useState } from "react";

export function UiverseUploadButton({ name, accept, label = "Upload" }: { name: string; accept?: string; label?: string }) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");

  return (
    <div className="uiverse-upload-control">
      <input
        ref={inputRef}
        id={inputId}
        name={name}
        type="file"
        accept={accept}
        className="uiverse-upload-input"
        aria-label={label}
        onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
      />
      <button type="button" className="uiverse-upload-button" onClick={() => inputRef.current?.click()}>
        {label}
      </button>
      <span className="uiverse-upload-filename" aria-live="polite">{fileName || "Aucun fichier choisi"}</span>
    </div>
  );
}
