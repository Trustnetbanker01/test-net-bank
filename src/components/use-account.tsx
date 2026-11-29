"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useSession } from "@/components/session";
import {
  claimStagedEmail,
  hydrateBank,
  loadBank,
  replaceBank,
  setDeskViewerEmail,
  subscribeBank,
  userByEmail,
  type BankState,
  type BankUser,
} from "@/lib/bank";
import { claimDeskAccount, whenDeskReady } from "@/lib/desk-sync";
import { firebaseBearer, pullDesk, rememberRevision } from "@/lib/vault-client";

const BankContext = createContext<BankState | null>(null);

export function BankProvider({ children }: { children: React.ReactNode }) {
  const { session } = useSession();
  const [state, setState] = useState<BankState | null>(null);
  const [deskReady, setDeskReady] = useState(false);

  useEffect(() => {
    setDeskViewerEmail(session?.email ?? null);
  }, [session?.email]);

  useEffect(() => {
    let stop = false;
    const read = () => {
      if (!stop) setState(loadBank());
    };
    const mail = session?.email?.trim();
    setDeskReady(!mail);
    void hydrateBank()
      .then(async () => {
        if (!mail) return;
        claimStagedEmail(mail);
        await whenDeskReady();
        for (let attempt = 0; attempt < 4 && !stop; attempt++) {
          if (userByEmail(loadBank(), mail)) break;
          const token = await firebaseBearer();
          if (token) {
            await claimDeskAccount(token);
            const remote = await pullDesk(token);
            if (remote.status === "updated") {
              rememberRevision(remote.revision);
              await replaceBank(remote.state, token);
            }
          }
          claimStagedEmail(mail);
          if (userByEmail(loadBank(), mail)) break;
          await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
        }
      })
      .finally(() => {
        if (!stop) {
          read();
          setDeskReady(true);
        }
      });
    const unsub = subscribeBank(read);
    return () => {
      stop = true;
      unsub();
    };
  }, [session?.email]);

  return <BankContext.Provider value={deskReady ? state : null}>{children}</BankContext.Provider>;
}

export function useAccount(): {
  state: BankState | null;
  user: BankUser | null;
} {
  const { session } = useSession();
  const state = useContext(BankContext);
  const user = state && session ? userByEmail(state, session.email) : null;
  return { state, user };
}
