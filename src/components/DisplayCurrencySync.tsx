"use client";

import { useEffect, useRef } from "react";
import { useSession } from "@/components/session";
import { useAccount } from "@/components/use-account";
import { useI18n } from "@/i18n/provider";
import { isMoneyCode } from "@/lib/currencies";

/** Keeps header display currency aligned with the signed-in user's desk profile. */
export function DisplayCurrencySync() {
  const { session } = useSession();
  const { user } = useAccount();
  const { displayCurrency, setDisplayCurrency } = useI18n();
  const lastUserCode = useRef<string | null>(null);

  useEffect(() => {
    if (!session?.email || !user?.displayCurrency || !isMoneyCode(user.displayCurrency)) return;
    const code = user.displayCurrency.toUpperCase();
    if (code === lastUserCode.current) return;
    lastUserCode.current = code;
    if (displayCurrency.toUpperCase() !== code) {
      setDisplayCurrency(code);
    }
  }, [session?.email, user?.displayCurrency, displayCurrency, setDisplayCurrency]);

  return null;
}