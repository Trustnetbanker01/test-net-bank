"use client";

import { Plus, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { BankPickerMenu } from "@/components/BankPickerMenu";
import { CurrencyFlag } from "@/components/currency-flag";
import { useI18n } from "@/i18n/provider";
import {
  BANK_COUNTRIES,
  countriesForCurrency,
  countryForCurrency,
  loadBanksForCountry,
  swiftOfBank,
  type BankOption,
} from "@/lib/banks";

function useDismissibleMenu(
  open: boolean,
  root: React.RefObject<HTMLDivElement | null>,
  searchRef: React.RefObject<HTMLInputElement | null>,
  onClose: () => void,
) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current();
    };
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) closeRef.current();
    };
    const timer = window.setTimeout(() => {
      window.addEventListener("pointerdown", onPointer);
    }, 0);
    window.addEventListener("keydown", onKey);
    queueMicrotask(() => searchRef.current?.focus());
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open, root, searchRef]);
}

export function BankNameSelect({
  currency,
  bank,
  onBank,
  onSwift,
}: {
  currency: string;
  bank: string;
  onBank: (name: string) => void;
  onSwift: (swift: string) => void;
}) {
  const { t } = useI18n();
  const preferredCountries = countriesForCurrency(currency);
  const [country, setCountry] = useState(() => countryForCurrency(currency));
  const countryName = BANK_COUNTRIES.find((item) => item.code === country)?.name ?? country;
  const currentCountry = BANK_COUNTRIES.find((item) => item.code === country) ?? BANK_COUNTRIES[0];

  const [banks, setBanks] = useState<BankOption[]>([]);
  const [banksLoading, setBanksLoading] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const [bankOpen, setBankOpen] = useState(false);
  const [countryQuery, setCountryQuery] = useState("");
  const [bankQuery, setBankQuery] = useState("");
  const [manual, setManual] = useState(false);
  const countryRoot = useRef<HTMLDivElement>(null);
  const bankRoot = useRef<HTMLDivElement>(null);
  const countrySearchRef = useRef<HTMLInputElement>(null);
  const bankSearchRef = useRef<HTMLInputElement>(null);
  const manualRef = useRef<HTMLInputElement>(null);
  const countryListId = useId();
  const bankListId = useId();
  const known = banks.some((item) => item.name === bank);

  useEffect(() => {
    const next = countryForCurrency(currency);
    setCountry(next);
    setCountryOpen(false);
    setBankOpen(false);
    setBankQuery("");
    setCountryQuery("");
    setManual(false);
  }, [currency]);

  useEffect(() => {
    let cancelled = false;
    setBanksLoading(true);
    void loadBanksForCountry(country).then((list) => {
      if (cancelled) return;
      setBanks(list);
      setBanksLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [country]);

  const countryChoices = useMemo(() => {
    const preferred = new Set(preferredCountries);
    const head = BANK_COUNTRIES.filter((item) => preferred.has(item.code));
    const rest = BANK_COUNTRIES.filter((item) => !preferred.has(item.code));
    return [...head, ...rest];
  }, [preferredCountries]);

  const filteredCountries = useMemo(() => {
    const folded = countryQuery.trim().toLowerCase();
    if (!folded) return countryChoices;
    return countryChoices.filter(
      (item) =>
        item.name.toLowerCase().includes(folded) ||
        item.code.toLowerCase().includes(folded) ||
        t(item.name).toLowerCase().includes(folded),
    );
  }, [countryChoices, countryQuery, t]);

  const matchedBanks = useMemo(() => {
    const folded = bankQuery.trim().toLowerCase();
    if (!folded) return banks;
    return banks.filter((item) => item.name.toLowerCase().includes(folded));
  }, [bankQuery, banks]);

  const customBank = bankQuery.trim();
  const canUseCustom =
    customBank.length > 0 &&
    !banks.some((item) => item.name.toLowerCase() === customBank.toLowerCase()) &&
    customBank.toLowerCase() !== bank.trim().toLowerCase();

  function pickBank(name: string) {
    onBank(name);
    onSwift(swiftOfBank(country, name));
    setManual(false);
    setBankOpen(false);
    setBankQuery("");
  }

  function pickCountry(code: string) {
    setCountry(code);
    setCountryOpen(false);
    setCountryQuery("");
    onBank("");
    onSwift("");
    setManual(false);
  }

  function toggleManual() {
    setCountryOpen(false);
    setBankOpen(false);
    setBankQuery("");
    if (manual) {
      setManual(false);
      return;
    }
    setManual(true);
  }

  useEffect(() => {
    if (!manual) return;
    queueMicrotask(() => manualRef.current?.focus());
  }, [manual]);

  useDismissibleMenu(countryOpen, countryRoot, countrySearchRef, () => setCountryOpen(false));
  useDismissibleMenu(bankOpen, bankRoot, bankSearchRef, () => setBankOpen(false));

  return (
    <div className="split">
      <div className="field">
        <span>{t("Country")}</span>
        <div className={`ccy${countryOpen ? " is-open" : ""}`} ref={countryRoot}>
          <button
            type="button"
            className="ccy-button"
            aria-haspopup="listbox"
            aria-expanded={countryOpen}
            aria-controls={countryListId}
            aria-label={t("Country")}
            onClick={() => {
              setBankOpen(false);
              setCountryOpen((next) => !next);
            }}
          >
            <CurrencyFlag code={currentCountry.code} />
            <span>{t(currentCountry.name)}</span>
          </button>
          {countryOpen ? (
            <div className="ccy-menu-panel">
              <div className="ccy-search">
                <span className="sr-only">{t("Search countries")}</span>
                <input
                  ref={countrySearchRef}
                  value={countryQuery}
                  onChange={(event) => setCountryQuery(event.target.value)}
                  placeholder={t("Search countries")}
                  autoComplete="off"
                />
              </div>
              <ul className="ccy-menu" id={countryListId} role="listbox" aria-label={t("Country")}>
                {filteredCountries.map((item) => (
                  <li key={item.code}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={item.code === country}
                      onClick={() => pickCountry(item.code)}
                    >
                      <CurrencyFlag code={item.code} />
                      <span>{t(item.name)}</span>
                    </button>
                  </li>
                ))}
                {filteredCountries.length === 0 ? (
                  <li className="ccy-empty" role="presentation">
                    {t("No country found.")}
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
      <div className="field">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span>{t("Bank name")}</span>
          <p className="trust-caption">
            {t("{currency} · banks in {country}", { currency, country: t(countryName) })}
            <span className="text-trust-primary/90"> · </span>
            <span className="font-medium text-trust-primary">{t("Tap + if your bank is not listed")}</span>
          </p>
        </div>
        <input type="hidden" name="bankName" value={bank} required={!manual} />
        <div className="bank-pick mt-1.5">
          {manual ? (
            <input
              ref={manualRef}
              aria-label={t("Bank name")}
              name="bankName"
              value={bank}
              autoComplete="organization"
              required
              onChange={(event) => onBank(event.target.value)}
              className="w-full rounded-[8px] border border-[color:var(--trust-border-strong)] bg-trust-chrome px-3 py-2 text-sm text-foreground outline-none focus:border-trust-primary focus:ring-2 focus:ring-trust-primary/20"
            />
          ) : (
            <div className={`ccy${bankOpen ? " is-open" : ""}`} ref={bankRoot}>
              <button
                type="button"
                className="ccy-button"
                aria-haspopup="listbox"
                aria-expanded={bankOpen}
                aria-controls={bankListId}
                aria-label={t("Bank name")}
                onClick={() => {
                  setCountryOpen(false);
                  setBankOpen((next) => !next);
                }}
              >
                <span className={bank ? "" : "text-trust-muted"}>{bank || t("Choose a bank")}</span>
              </button>
              {bankOpen ? (
                <div className="ccy-menu-panel bank-menu-panel">
                  <div className="ccy-search">
                    <span className="sr-only">{t("Search banks")}</span>
                    <input
                      ref={bankSearchRef}
                      value={bankQuery}
                      onChange={(event) => setBankQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && customBank) {
                          event.preventDefault();
                          pickBank(customBank);
                        }
                      }}
                      aria-label={t("Search banks")}
                      autoComplete="off"
                    />
                  </div>
                  <BankPickerMenu
                    listId={bankListId}
                    label={t("Bank name")}
                    banksLoading={banksLoading}
                    bank={bank}
                    known={known}
                    canUseCustom={canUseCustom}
                    customBank={customBank}
                    matchedBanks={matchedBanks}
                    onPick={pickBank}
                    loadingLabel={t("Loading banks…")}
                    otherLabel={t("Other")}
                    emptyLabel={t("No bank found.")}
                    countLabel={t("{count} banks in this country.", { count: String(banks.length) })}
                  />
                </div>
              ) : null}
            </div>
          )}
          <button
            type="button"
            className="bank-add"
            aria-label={manual ? t("Choose a bank") : t("Other")}
            aria-pressed={manual}
            title={manual ? t("Choose a bank") : t("Type bank name manually")}
            onClick={toggleManual}
          >
            {manual ? (
              <X className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            ) : (
              <Plus className="h-6 w-6" strokeWidth={2.75} aria-hidden />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
