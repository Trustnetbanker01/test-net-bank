"use client";

import { useCallback, useState } from "react";
import { useAccount } from "@/components/use-account";
import { useDesk } from "@/components/desk-provider";
import { useI18n } from "@/i18n/provider";
import { persistDisplayCurrencyToDesk } from "@/lib/persist-display-currency";
import { toast } from "@/components/toast";

/** Updates header display currency locally and on the desk when signed in. */
export function useSetDisplayCurrency() {
  const { t, setDisplayCurrency } = useI18n();
  const { user } = useAccount();
  const { refresh } = useDesk();
  const [busy, setBusy] = useState(false);

  const choose = useCallback(
    async (code: string) => {
      setDisplayCurrency(code);
      if (!user) return true;

      setBusy(true);
      try {
        const result = await persistDisplayCurrencyToDesk(code, user.id);
        if (!result.ok) {
          toast(t(result.error));
          return false;
        }
        await refresh();
        return true;
      } finally {
        setBusy(false);
      }
    },
    [refresh, setDisplayCurrency, t, user],
  );

  return { choose, busy };
}