"use client";

import { useEffect } from "react";
import { normalizeLocale, translateText, type AppLocale } from "@/lib/i18n";

export function LocaleRuntime() {
  useEffect(() => {
    const originals = new WeakMap<Text, string>();
    const translatedValues = new WeakMap<Text, string>();
    const originalAttributes = new WeakMap<Element, Map<string, string>>();
    let activeLocale: AppLocale = "fr";
    let originalTitle: string | null = null;
    let localizedTitle = "";

    function translateDocumentTitle(locale: AppLocale) {
      const titleElement = document.querySelector("title");
      if (!titleElement) return;
      const current = titleElement.textContent ?? "";
      if (current !== localizedTitle) originalTitle = current;
      const nextTitle = translateText(originalTitle ?? current, locale);
      if (current !== nextTitle) titleElement.textContent = nextTitle;
      localizedTitle = nextTitle;
    }

    function applyToDom(locale: AppLocale) {
      activeLocale = locale;
      document.documentElement.lang = locale;
      document.documentElement.dir = locale === "ar-TN" ? "rtl" : "ltr";
      document.documentElement.dataset.locale = locale;
      translateDocumentTitle(locale);
      const accountElement = document.querySelector<HTMLElement>("[data-user-locale]");
      if (accountElement) {
        // This attribute is observed below so server-side locale changes are
        // picked up. Reassigning the same value still fires MutationObserver,
        // which used to cause an endless DOM translation loop on account pages.
        if (accountElement.dataset.userLocale !== locale) accountElement.dataset.userLocale = locale;
        const direction = locale === "ar-TN" ? "rtl" : "ltr";
        if (accountElement.lang !== locale) accountElement.lang = locale;
        if (accountElement.dir !== direction) accountElement.dir = direction;
      }

      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          return node.parentElement?.closest("script, style, noscript")
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_ACCEPT;
        },
      });
      let current: Node | null;
      while ((current = walker.nextNode())) {
        const textNode = current as Text;
        const value = textNode.nodeValue ?? "";
        let source = originals.get(textNode);
        if (!source || (value !== source && value !== translatedValues.get(textNode))) {
          source = value;
          originals.set(textNode, source);
        }
        const translated = translateText(source, locale);
        if (textNode.nodeValue !== translated) textNode.nodeValue = translated;
        translatedValues.set(textNode, translated);
      }

      document.querySelectorAll<HTMLElement>("input, textarea, button, a, [role='button']").forEach((element) => {
        let saved = originalAttributes.get(element);
        if (!saved) {
          saved = new Map<string, string>();
          originalAttributes.set(element, saved);
        }
        for (const attribute of ["placeholder", "aria-label", "title"]) {
          const existing = element.getAttribute(attribute);
          if (existing && !saved.has(attribute)) saved.set(attribute, existing);
          const original = saved.get(attribute);
          if (original) element.setAttribute(attribute, translateText(original, locale));
        }
      });
    }

    const accountLocale = document.querySelector<HTMLElement>("[data-user-locale]")?.dataset.userLocale;
    const storedLocale = window.localStorage.getItem("subtrack-locale");
    applyToDom(normalizeLocale(accountLocale || storedLocale));

    const observer = new MutationObserver(() => {
      const account = document.querySelector<HTMLElement>("[data-user-locale]")?.dataset.userLocale;
      const nextLocale = normalizeLocale(account || window.localStorage.getItem("subtrack-locale"));
      if (nextLocale !== activeLocale) applyToDom(nextLocale);
      else applyToDom(activeLocale);
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["data-user-locale"],
    });
    const titleObserver = new MutationObserver(() => translateDocumentTitle(activeLocale));
    titleObserver.observe(document.head, { subtree: true, childList: true, characterData: true });

    const onLocaleChange = (event: Event) => applyToDom(normalizeLocale((event as CustomEvent<string>).detail));
    window.addEventListener("subtrack:locale-change", onLocaleChange);
    return () => {
      observer.disconnect();
      titleObserver.disconnect();
      window.removeEventListener("subtrack:locale-change", onLocaleChange);
    };
  }, []);

  return null;
}
