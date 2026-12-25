"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { STRINGS } from "./i18n";

const STORAGE_KEY = "cinedna_lang";

const LanguageContext = createContext({
  lang: "el",
  setLang: () => {},
  t: STRINGS.el,
});

// ?lang= in the link wins, then the visitor's own earlier choice, then the
// browser: Greek browsers get Greek, everyone else English.
function detectLanguage() {
  const isKnown = (value) => value === "el" || value === "en";
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (isKnown(fromUrl)) return fromUrl;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (isKnown(stored)) return stored;
  return navigator.language?.toLowerCase().startsWith("el") ? "el" : "en";
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("el");

  useEffect(() => {
    // Deferred to after mount (not lazy useState init) so SSR and the
    // first client render both produce "el", avoiding a hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLangState(detectLanguage());
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Only an explicit choice is remembered, never the detected default.
  const setLang = useCallback((next) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    setLangState(next);
  }, []);

  const value = useMemo(
    () => ({ lang, setLang, t: STRINGS[lang] ?? STRINGS.el }),
    [lang, setLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
