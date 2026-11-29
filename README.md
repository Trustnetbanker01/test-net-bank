# TrustNet Bank

Next.js app for **trust-net-bank** (Firebase Auth + server desk in Firestore).

## Firebase setup

1. **Web** — `src/lib/firebase-public.ts` and `.env.local` `NEXT_PUBLIC_FIREBASE_*` (same as Firebase Console web app).
2. **Authentication** — enable Email/Password and Google; add your site host and `localhost` under **Authorized domains**.
3. **Firestore** — create database; deploy rules from `firestore.rules` (`firebase deploy --only firestore:rules`).
4. **Server desk** — download a service account key for project `trust-net-bank` and either:
   - set `FIREBASE_SERVICE_ACCOUNT` in `.env.local` (paste JSON on one line), or
   - save as `firebase-service-account.json` in this folder, or
   - set `FIREBASE_SERVICE_ACCOUNT_PATH=/path/to/key.json`

**Local dev without a key:** with no service account, the API stores the desk in `data/desk.json` automatically.

Check: `GET /api/health/firebase` → `serverFirestore` should be `service-account` (prod) or `local-file` (dev).# test-net-ban
