"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CurrencyFlag } from "@/components/CurrencyFlag";
import { useI18n } from "@/i18n/provider";

export type CurrencyOption = {
  code: string;
  label: string;
};

export function CurrencySelect({
  value,
  options,
  onChange,
  label,
  density = "default",
  disabled = false,
}: {
  value: string;
  options: CurrencyOption[];
  onChange: (code: string) => void;
  label: string;
  density?: "default" | "compact";
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [box, setBox] = useState({ top: 0, left: 0, width: 288, maxHeight: 384 });
  const root = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [portaled, setPortaled] = useState(false);
  const listId = useId();
  const current = options.find((item) => item.code === value) ?? options[0];
  const searchable = options.length > 12;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const place = () => {
      const rect = root.current?.getBoundingClientRect();
      if (!rect) return;
      const top = rect.bottom + 4;
      const view = document.documentElement.clientWidth;
      const width = Math.min(Math.max(rect.width, 16 * 12), view - 16);
      const left = Math.min(Math.max(8, rect.left), view - width - 8);
      setBox({
        top,
        left,
        width,
        maxHeight: Math.max(160, Math.min(384, window.innerHeight - top - 12)),
      });
    };
    place();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (root.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    queueMicrotask(() => searchRef.current?.focus());
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    setPortaled(true);
  }, []);

  const buttonText =
    density === "compact" ? (current?.code ?? value) : (current?.label ?? value);

  return (
    <div
      className={`${density === "compact" ? "ccy ccy--compact" : "ccy"}${open ? " is-open" : ""}`}
      ref={root}
    >
      <button
        type="button"
        className={density === "compact" ? "ccy-button ccy-button--compact" : "ccy-button"}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={label}
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          setOpen((next) => !next);
        }}
      >
        {current ? <CurrencyFlag code={current.code} /> : null}
        <span>{buttonText}</span>
      </button>
      {open && portaled
        ? createPortal(
            <div
              ref={menuRef}
              className="ccy-menu-panel ccy-menu-panel--fixed"
              style={{
                top: box.top,
                left: box.left,
                width: box.width,
                maxHeight: box.maxHeight,
              }}
            >
              {searchable ? (
                <label className="ccy-search">
                  <span className="sr-only">{t("Search")}</span>
                  <input
                    ref={searchRef}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    aria-label={t("Search")}
                    autoComplete="off"
                  />
                </label>
              ) : null}
              <ul className="ccy-menu" id={listId} role="listbox" aria-label={label}>
                {filtered.map((item) => (
                  <li key={item.code}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={item.code === value}
                      onClick={() => {
                        onChange(item.code);
                        setOpen(false);
                      }}
                    >
                      <CurrencyFlag code={item.code} />
                      <span>{item.label}</span>
                    </button>
                  </li>
                ))}
                {filtered.length === 0 ? (
                  <li className="ccy-empty" role="presentation">
                    {t("No currency found.")}
                  </li>
                ) : null}
              </ul>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
