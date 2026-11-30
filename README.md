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

## Deploy on Vercel

Set **Root Directory** to `trust bank` (the folder that contains this `package.json`).

### Required environment variables

| Variable | Purpose |
|----------|---------|
| `FIREBASE_SERVICE_ACCOUNT` | Full service-account JSON **or** base64-encoded JSON (Vercel cannot use `FIREBASE_SERVICE_ACCOUNT_PATH` / local files). |
| `BANK_ENCRYPTION_KEY` | Optional locally; set in production if you use sealed PIN/TOTP (`openssl rand -base64 32`). |

`NEXT_PUBLIC_FIREBASE_*` can mirror `.env.local`, or leave unset to use `src/lib/firebase-public.ts`.

After deploy:

1. **Firebase Auth** → Authorized domains → add `your-app.vercel.app` and any custom domain.
2. Deploy Firestore rules: `firebase deploy --only firestore:rules`.
3. While signed in on your production site, open `/api/health/firebase` — `serverFirestore` must be `"service-account"` and `productionReady` must be `true`.

If login works but transfers/accounts fail, the service account env var is usually missing or the private key lost newlines (paste JSON as one line or use base64).
