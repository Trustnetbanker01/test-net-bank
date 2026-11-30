"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CurrencyFlag } from "@/components/currency-flag";
import { foldLanguage, LOCALES, localeById, type Locale, type LocaleId } from "@/i18n/locales";
import { useI18n } from "@/i18n/provider";
import { rendersTranslation } from "@/i18n/written";

const ROW = 44;

function useLanguageQuery() {
  const [query, setQuery] = useState("");
  const folded = foldLanguage(query.trim());
  const items = LOCALES.filter((item) => {
    if (!folded) return true;
    return [item.native, item.name, item.code, item.id, item.also].some((part) =>
      foldLanguage(part).includes(folded),
    );
  });
  return { query, setQuery, items };
}

function LanguageOptions({
  items,
  locale,
  listId,
  label,
  maxHeight,
  englishNote,
  onPick,
}: {
  items: readonly Locale[];
  locale: string;
  listId?: string;
  label: string;
  maxHeight: number;
  englishNote: string;
  onPick: (id: LocaleId) => void;
}) {
  const [scrollTop, setScrollTop] = useState(0);
  const start = Math.max(0, Math.floor(scrollTop / ROW) - 3);
  const visible = Math.ceil(maxHeight / ROW) + 8;
  const slice = items.slice(start, start + visible);

  return (
    <div
      className="lang-scroll"
      style={{ maxHeight }}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
    >
      <ul id={listId} role="listbox" aria-label={label} style={{ height: Math.max(items.length, 1) * ROW }}>
        {slice.map((item, index) => (
          <li
            key={item.id}
            style={{ position: "absolute", top: (start + index) * ROW, left: 0, right: 0, height: ROW }}
          >
            <button type="button" role="option" aria-selected={item.id === locale} onClick={() => onPick(item.id)}>
              <CurrencyFlag code={item.id} />
              <span>{item.native}</span>
              {rendersTranslation(item.id) ? null : (
                <small className="lang-note">{englishNote}</small>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

type MenuBox = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  openAbove: boolean;
};

function placeMenu(root: HTMLDivElement | null): MenuBox | null {
  const rect = root?.getBoundingClientRect();
  if (!rect) return null;
  const pad = 8;
  const safeBottom =
    typeof window !== "undefined"
      ? Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("env(safe-area-inset-bottom)")) ||
        0
      : 0;
  const viewW = document.documentElement.clientWidth;
  const viewH = window.innerHeight;
  const width = Math.min(280, viewW - pad * 2);
  const rightAligned = rect.right - width;
  const leftFinal = Math.min(
    Math.max(pad, rightAligned >= pad ? rightAligned : rect.left),
    viewW - width - pad,
  );
  const spaceBelow = viewH - rect.bottom - pad - safeBottom;
  const spaceAbove = rect.top - pad;
  const openAbove = spaceBelow < 220 && spaceAbove > spaceBelow;
  const maxHeight = Math.max(
    140,
    Math.min(420, openAbove ? spaceAbove - 12 : spaceBelow - 12),
  );
  const top = openAbove ? Math.max(pad, rect.top - maxHeight - 6) : rect.bottom + 4;
  return { top, left: leftFinal, width, maxHeight, openAbove };
}

export function LanguageSelect({ variant = "menu" }: { variant?: "menu" | "list" }) {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState<MenuBox>({
    top: 0,
    left: 0,
    width: 280,
    maxHeight: 360,
    openAbove: false,
  });
  const [mounted, setMounted] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const current = localeById(locale);
  const { query, setQuery, items } = useLanguageQuery();
  const englishNote = t("English text");

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const place = () => {
      const next = placeMenu(root.current);
      if (next) setBox(next);
    };
    place();
    const frame = window.requestAnimationFrame(() => searchRef.current?.focus());
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, setQuery]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (root.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const pick = (id: LocaleId) => {
    setLocale(id);
    setOpen(false);
  };

  const search = (
    <label className="lang-search">
      <span className="sr-only">{t("Search languages")}</span>
      <input
        ref={variant === "menu" ? searchRef : undefined}
        type="search"
        value={query}
        aria-label={t("Search languages")}
        onChange={(event) => setQuery(event.target.value)}
      />
    </label>
  );

  const empty = items.length === 0 ? <p className="lang-empty">{t("No language found.")}</p> : null;

  if (variant === "list") {
    return (
      <div className="lang-list">
        <p className="kicker">{t("Language")}</p>
        {search}
        <LanguageOptions
          key={query}
          items={items}
          locale={locale}
          label={t("Language")}
          maxHeight={448}
          englishNote={englishNote}
          onPick={pick}
        />
        {empty}
      </div>
    );
  }

  const menuPanel = open ? (
    <div
      ref={menuRef}
      className="lang-menu lang-menu--portal"
      role="dialog"
      aria-modal="false"
      style={{
        top: box.top,
        left: box.left,
        width: box.width,
        maxHeight: box.maxHeight,
      }}
      data-open-above={box.openAbove ? "" : undefined}
    >
      {search}
      <LanguageOptions
        key={query}
        items={items}
        locale={locale}
        listId={listId}
        label={t("Language")}
        maxHeight={Math.max(120, box.maxHeight - 68)}
        englishNote={englishNote}
        onPick={pick}
      />
      {empty}
    </div>
  ) : null;

  return (
    <div className="lang lang--menu" ref={root} data-tour="language-picker">
      <button
        type="button"
        className="text-button lang-button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={(event) => {
          event.stopPropagation();
          setOpen((value) => !value);
        }}
      >
        <span className="sr-only">{t("Language")}</span>
        <CurrencyFlag code={current.id} />
        <span className="lang-button__code">{current.code}</span>
      </button>
      {open && mounted ? createPortal(menuPanel, document.body) : null}
    </div>
  );
}