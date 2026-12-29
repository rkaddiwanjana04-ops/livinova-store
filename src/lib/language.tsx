"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type LangMode = "si" | "en";

interface LanguageContextValue {
  lang: LangMode;
  setLang: (l: LangMode) => void;
  toggleLang: () => void;
  t: (si: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  t: (_si, en) => en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LangMode>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lv-lang") as LangMode | null;
      if (saved === "si" || saved === "en") {
        setLangState(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  function setLang(next: LangMode) {
    setLangState(next);
    try {
      localStorage.setItem("lv-lang", next);
    } catch {
      // ignore
    }
  }

  function toggleLang() {
    setLang(lang === "en" ? "si" : "en");
  }

  function t(si: string, en: string): string {
    return lang === "si" ? si : en;
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
