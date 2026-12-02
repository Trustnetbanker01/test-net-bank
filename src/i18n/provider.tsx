"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { LOCALES, localeById, type LocaleId } from "@/i18n/locales";
import { SSR_I18N_FALLBACK } from "@/i18n/client-fallback";
import { deskLabels } from "@/i18n/desk-labels";
import { catalog } from "@/i18n/messages";
import type { I18nValue } from "@/i18n/provider-types";
import { writtenLocale } from "@/i18n/written";
import { isMoneyCode } from "@/lib/currencies";
import { translationHasStaleCurrency } from "@/lib/i18n-currency";

export type { I18nValue } from "@/i18n/provider-types";

const LOCALE_KEY = "trustnet-locale";
const CURRENCY_KEY = "trustnet-display-currency";
const PACK = "trustnet-tr-v3:";

const I18nContext = createContext<I18nValue | null>(null);

function applyDocument(locale: LocaleId) {
  const item = localeById(writtenLocale(locale));
  document.documentElement.lang = item.id === "zh" ? "zh-Hans" : item.id;
  document.documentElement.dir = item.dir;
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleId>("en");
  const [displayCurrency, setDisplayCurrencyState] = useState("");
  const [pack, setPack] = useState<Record<string, string> | null>(null);
  const [translating, setTranslating] = useState(false);
  const [languageFailed, setLanguageFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedLocale = localStorage.getItem(LOCALE_KEY);
    if (savedLocale && LOCALES.some((item) => item.id === savedLocale)) {
      setLocaleState(savedLocale as LocaleId);
    }
    const savedCurrency = localStorage.getItem(CURRENCY_KEY);
    if (savedCurrency && isMoneyCode(savedCurrency)) {
      setDisplayCurrencyState(savedCurrency.toUpperCase());
    }
    const legacy = localStorage.getItem("blackworld-locale");
    if (!savedLocale && legacy && LOCALES.some((item) => item.id === legacy)) {
      setLocaleState(legacy as LocaleId);
      localStorage.setItem(LOCALE_KEY, legacy);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    applyDocument(locale);
    const written = writtenLocale(locale);
    setLanguageFailed(false);
    if (written === "en") {
      setPack(null);
      setTranslating(false);
      return;
    }
    const bundled = catalog[written];
    const storageKey = PACK + written;
    const packReady = (parsed: Record<string, string> | null) =>
      Boolean(
        parsed &&
          typeof parsed["Account credited"] === "string" &&
          typeof parsed["Staff"] === "string" &&
          Object.keys(parsed).length > 40,
      );
    const savedPack = localStorage.getItem(storageKey);
    if (savedPack) {
      try {
        const parsed = JSON.parse(savedPack) as Record<string, string>;
        if (packReady(parsed)) {
          setPack(parsed);
          setTranslating(false);
        }
      } catch {
        localStorage.removeItem(storageKey);
      }
    }
    if (!bundled && !savedPack) setPack(null);
    setTranslating(true);
    const controller = new AbortController();
    const extraUrl = `/api/i18n/extra/${written}`;
    const mainUrl = `/api/i18n/${written}`;
    Promise.all([
      fetch(extraUrl, { signal: controller.signal, cache: "no-store" }).then((response) =>
        response.ok ? (response.json() as Promise<Record<string, string>>) : {},
      ),
      bundled
        ? Promise.resolve(bundled)
        : fetch(mainUrl, { signal: controller.signal, cache: "no-store" }).then((response) =>
            response.ok ? (response.json() as Promise<Record<string, string>>) : {},
          ),
    ])
      .then(([extra, main]) => {
        if (controller.signal.aborted) return;
        const data = { ...(main ?? {}), ...(extra ?? {}) };
        const entries = Object.keys(data).length;
        if (!bundled && entries === 0) {
          setPack(null);
          setTranslating(false);
          setLanguageFailed(true);
          return;
        }
        try {
          if (entries > 0) localStorage.setItem(storageKey, JSON.stringify(data));
        } catch {
          /* optional */
        }
        setPack(data);
        setTranslating(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setTranslating(false);
        if (!bundled) setLanguageFailed(true);
      });
    return () => controller.abort();
  }, [locale, ready]);

  const setLocale = useCallback((next: LocaleId) => {
    setLocaleState(next);
    localStorage.setItem(LOCALE_KEY, next);
    setPack(null);
    setTranslating(false);
    setLanguageFailed(false);
  }, []);

  const setDisplayCurrency = useCallback((code: string) => {
    const next = isMoneyCode(code) ? code.toUpperCase() : "USD";
    setDisplayCurrencyState(next);
    localStorage.setItem(CURRENCY_KEY, next);
  }, []);

  const t = useCallback(
    (text: string, vars?: Record<string, string | number>) => {
      const written = writtenLocale(locale);
      const bundled = catalog[written];
      let value = bundled?.[text] ?? deskLabels[written]?.[text] ?? pack?.[text] ?? text;
      const currencyVar = vars?.currency != null ? String(vars.currency) : undefined;
      const currencyInLabel =
        currencyVar != null &&
        (text.includes("{currency}") ||
          text === "Amount" ||
          text === "Amount ({currency})" ||
          text === "New balance ({currency})" ||
          text === "Service balance ({currency})");
      if (currencyInLabel && value !== text && translationHasStaleCurrency(value, currencyVar)) {
        value = text;
      }
      if (vars) {
        for (const [key, replacement] of Object.entries(vars)) {
          value = value.replaceAll(`{${key}}`, String(replacement));
        }
      }
      return value;
    },
    [locale, pack],
  );

  const value = useMemo(
    () => ({ locale, setLocale, displayCurrency, setDisplayCurrency, t }),
    [locale, setLocale, displayCurrency, setDisplayCurrency, t],
  );

  return (
    <I18nContext.Provider value={value}>
      {children}
      {translating ? (
        <p className="i18n-status" role="status" aria-live="polite">
          {t("Translating")}
        </p>
      ) : null}
      {languageFailed ? (
        <p className="i18n-status" role="alert">
          {t("This language could not be loaded.")}
        </p>
      ) : null}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nValue {
  return useContext(I18nContext) ?? SSR_I18N_FALLBACK;
}