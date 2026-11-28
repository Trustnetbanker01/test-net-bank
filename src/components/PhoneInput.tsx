"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CurrencyFlag, hasCurrencyFlag } from "@/components/CurrencyFlag";
import { useI18n } from "@/i18n/provider";
import {
  countryByIso,
  joinPhone,
  listDialCountries,
  splitPhone,
} from "@/lib/dial-codes";

function CountryFlag({ iso }: { iso: string }) {
  if (hasCurrencyFlag(iso)) return <CurrencyFlag code={iso} />;
  const emoji = [...iso.toUpperCase()]
    .map((char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
    .join("");
  return (
    <span className="phone-emoji" aria-hidden="true">
      {emoji}
    </span>
  );
}

function Chevron() {
  return (
    <svg
      className="phone-chevron"
      viewBox="0 0 12 12"
      width="12"
      height="12"
      aria-hidden="true"
    >
      <path
        d="M2.5 4.5 L6 8 L9.5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

type MenuBox = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
};

export function PhoneInput({
  label,
  value,
  onChange,
  invalid,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}) {
  const { t } = useI18n();
  const labelId = useId();
  const parsed = splitPhone(value);
  const [iso, setIso] = useState(parsed.iso);
  const [national, setNational] = useState(parsed.national);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuBox, setMenuBox] = useState<MenuBox>({
    top: 0,
    left: 0,
    width: 300,
    maxHeight: 280,
  });
  const [mounted, setMounted] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const emitted = useRef(value);
  const listId = useId();
  const country = countryByIso(iso);
  const items = listDialCountries(query);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (value === emitted.current) return;
    const next = splitPhone(value);
    setIso(next.iso);
    setNational(next.national);
    emitted.current = value;
  }, [value]);

  const placeMenu = () => {
    const btn = anchor.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const width = Math.min(320, Math.max(240, window.innerWidth - 16));
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
    const spaceBelow = window.innerHeight - rect.bottom - 8;
    const spaceAbove = rect.top - 8;
    const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;
    const maxHeight = Math.min(320, Math.max(160, openUp ? spaceAbove - 4 : spaceBelow - 4));
    setMenuBox({
      top: openUp ? rect.top - maxHeight - 4 : rect.bottom + 4,
      left,
      width,
      maxHeight,
    });
  };

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    placeMenu();
    const frame = window.requestAnimationFrame(() => {
      searchRef.current?.focus();
      const list = listRef.current;
      const selected = list?.querySelector<HTMLElement>(
        '[aria-selected="true"]',
      );
      if (list && selected) {
        list.scrollTop = Math.max(0, selected.offsetTop - 8);
      }
    });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (root.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };
    const onLayout = () => placeMenu();
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", onLayout);
    window.addEventListener("scroll", onLayout, true);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", onLayout);
      window.removeEventListener("scroll", onLayout, true);
    };
  }, [open]);

  function emit(nextIso: string, nextNational: string) {
    const joined = joinPhone(nextIso, nextNational);
    emitted.current = joined;
    onChange(joined);
  }

  const menu =
    open && mounted ? (
      <div
        ref={menuRef}
        className="phone-menu phone-menu--fixed"
        style={{
          top: menuBox.top,
          left: menuBox.left,
          width: menuBox.width,
          maxHeight: menuBox.maxHeight,
        }}
      >
        <div className="lang-search">
          <input
            ref={searchRef}
            type="search"
            value={query}
            aria-label={t("Search countries")}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
          />
        </div>
        {items.length === 0 ? (
          <p className="lang-empty">{t("No country found.")}</p>
        ) : (
          <ul
            id={listId}
            role="listbox"
            aria-label={t("Country code")}
            ref={listRef}
            className="phone-menu-list"
          >
            {items.map((item) => (
              <li key={item.iso}>
                <button
                  type="button"
                  role="option"
                  aria-selected={item.iso === iso}
                  onClick={() => {
                    setIso(item.iso);
                    emit(item.iso, national);
                    setOpen(false);
                  }}
                >
                  <CountryFlag iso={item.iso} />
                  <span className="phone-name">{item.name}</span>
                  <span className="phone-dial">+{item.dial}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    ) : null;

  return (
    <div className="py-2">
      <label
        id={labelId}
        className="text-sm font-medium text-foreground/90"
      >
        {label}
      </label>
      <div
        className="phone mt-1.5"
        data-invalid={invalid ? "true" : undefined}
      >
        <div className="phone-code" ref={root}>
          <button
            ref={anchor}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-label={`${t("Country code")}, ${country.name}, +${country.dial}`}
            onClick={() => setOpen((current) => !current)}
          >
            <CountryFlag iso={country.iso} />
            <span>+{country.dial}</span>
            <Chevron />
          </button>
        </div>
        <input
          autoComplete="tel-national"
          inputMode="tel"
          value={national}
          aria-labelledby={labelId}
          aria-invalid={invalid || undefined}
          onChange={(event) => {
            const next = event.target.value.replace(/[^\d\s()-]/g, "");
            setNational(next);
            emit(iso, next);
          }}
        />
      </div>
      {mounted && menu ? createPortal(menu, document.body) : null}
    </div>
  );
}