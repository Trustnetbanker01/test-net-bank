"use client";

import { useEffect, useRef, useState } from "react";
import type { BankOption } from "@/lib/banks";

const ROW_PX = 40;
const OVERSCAN = 12;

export function BankPickerMenu({
  listId,
  label,
  banksLoading,
  bank,
  known,
  canUseCustom,
  customBank,
  matchedBanks,
  onPick,
  loadingLabel,
  otherLabel,
  emptyLabel,
  countLabel,
}: {
  listId: string;
  label: string;
  banksLoading: boolean;
  bank: string;
  known: boolean;
  canUseCustom: boolean;
  customBank: string;
  matchedBanks: BankOption[];
  onPick: (name: string) => void;
  loadingLabel: string;
  otherLabel: string;
  emptyLabel: string;
  countLabel: string;
}) {
  const scroller = useRef<HTMLUListElement>(null);
  const [windowStart, setWindowStart] = useState(0);
  const [windowCount, setWindowCount] = useState(48);

  useEffect(() => {
    setWindowStart(0);
    const el = scroller.current;
    if (el) el.scrollTop = 0;
  }, [matchedBanks]);

  function onScroll() {
    const el = scroller.current;
    if (!el) return;
    const start = Math.max(0, Math.floor(el.scrollTop / ROW_PX) - OVERSCAN);
    const count = Math.ceil(el.clientHeight / ROW_PX) + OVERSCAN * 2;
    setWindowStart(start);
    setWindowCount(count);
  }

  const slice = matchedBanks.slice(windowStart, windowStart + windowCount);
  const padTop = windowStart * ROW_PX;
  const padBottom = Math.max(0, matchedBanks.length - windowStart - slice.length) * ROW_PX;
  const showEmpty =
    matchedBanks.length === 0 && !canUseCustom && !(bank && !known) && !banksLoading;

  return (
    <ul className="ccy-menu" id={listId} role="listbox" aria-label={label} ref={scroller} onScroll={onScroll}>
      {banksLoading && matchedBanks.length === 0 ? (
        <li className="ccy-empty" role="presentation">
          {loadingLabel}
        </li>
      ) : null}
      {bank && !known ? (
        <li>
          <button type="button" role="option" aria-selected onClick={() => onPick(bank)}>
            <span>{bank}</span>
          </button>
        </li>
      ) : null}
      {canUseCustom ? (
        <li>
          <button type="button" role="option" aria-selected={false} onClick={() => onPick(customBank)}>
            <span>
              {otherLabel}: {customBank}
            </span>
          </button>
        </li>
      ) : null}
      {!banksLoading && matchedBanks.length > 0 ? (
        <li className="ccy-empty bank-menu-count" role="presentation">
          {countLabel}
        </li>
      ) : null}
      {padTop > 0 ? <li role="presentation" aria-hidden style={{ height: padTop, padding: 0 }} /> : null}
      {slice.map((item) => (
        <li key={`${item.swift ?? ""}:${item.name}`}>
          <button
            type="button"
            role="option"
            aria-selected={item.name === bank}
            onClick={() => onPick(item.name)}
          >
            <span>{item.name}</span>
          </button>
        </li>
      ))}
      {padBottom > 0 ? <li role="presentation" aria-hidden style={{ height: padBottom, padding: 0 }} /> : null}
      {showEmpty ? (
        <li className="ccy-empty" role="presentation">
          {emptyLabel}
        </li>
      ) : null}
    </ul>
  );
}
