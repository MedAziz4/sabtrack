/* From Uiverse.io by Priyanshu02020 - https://uiverse.io/Priyanshu02020/popular-puma-87
 * MIT License, Copyright (c) Priyanshu02020
 */
"use client";

import { useEffect, useState } from "react";

export function UiverseLikeButton({ id }: { id: string }) {
  const storageKey = `subtrack:liked-plan:${id}`;
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    setLiked(window.localStorage.getItem(storageKey) === "true");
  }, [storageKey]);

  function toggleLike() {
    const next = !liked;
    setLiked(next);
    window.localStorage.setItem(storageKey, String(next));
  }

  return (
    <div className="uiverse-like" aria-label="Aimer cette offre">
      <input className="uiverse-like__checkbox" id={`like-${id}`} type="checkbox" checked={liked} onChange={toggleLike} aria-label="Ajouter aux favoris" />
      <label className="uiverse-like__label" htmlFor={`like-${id}`}>
        <svg className="uiverse-like__icon" fillRule="nonzero" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="m11.645 20.91-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z" />
        </svg>
        <span className="uiverse-like__text">J&apos;aime</span>
      </label>
      <span className={`uiverse-like__count ${liked ? "uiverse-like__count--hidden" : ""}`}>{liked ? 0 : 0}</span>
      <span className={`uiverse-like__count uiverse-like__count--second ${liked ? "uiverse-like__count--liked" : ""}`}>{liked ? 1 : 0}</span>
    </div>
  );
}
