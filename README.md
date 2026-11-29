# TrustNet Bank

Next.js app for **trust-net-bank** (Firebase Auth + server desk in Firestore).

## Firebase setup

1. **Web** — `src/lib/firebase-public.ts` and `.env.local` `NEXT_PUBLIC_FIREBASE_*` (same as Firebase Console web app).
2. **Authentication** — enable Email/Password and Google; add your site host and `localhost` under **Authorized domains**.
3. **Firestore** — create database; deploy rules from `firestore.rules` (`firebase deploy --only firestore:rules`).
4. **Server desk** — Firebase Console → **Service accounts** → **Generate new private key**, then install it **outside the repo**:

```bash
pnpm run firebase:install-key -- ~/Downloads/trust-net-bank-*.json
```

This copies the key to `~/.config/trust-net-bank/firebase-service-account.json` (mode `600`) and updates `.env.local` with `FIREBASE_SERVICE_ACCOUNT_PATH`. Do **not** commit the JSON or paste it into chat.

All desk data (accounts, balances, cards, approvals) lives in **Cloud Firestore** only (`desks/presentation`). There is no `data/desk.json` fallback.

Check: `GET /api/health/firebase` → `serverFirestore: "service-account"` and `deskStorage: "firestore-only"`.

**Firestore console looks empty?** After adding a service account, seed once from a legacy export (if you have one):

```bash
pnpm run desk:sync-firestore
```

Then open collection `desks` → document `presentation`. Optional: `pnpm dlx firebase-tools deploy --only firestore:rules` (uses `firebase.json` + `.firebaserc`).
