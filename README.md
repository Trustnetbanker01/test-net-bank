# TrustNet Bank

Next.js banking desk (same stack as **Blackworld**): Firebase Auth + Firestore `desks/presentation`, with optional Firebase Admin for push only.

## Default administrator

Create this user in **Firebase Console → Authentication** (Email/Password) if it does not exist yet:

| Field        | Value                        |
| ------------ | ---------------------------- |
| **Email**    | `Trustnetbanker01@gmail.com` |
| **Password** | `TrustNet-Admin-2026!`       |

Sign in at `/login` (credentials are not shown on the public site). The desk assigns **administrator** to this email when no other admin exists. **Change the password** under **Settings** after the first login.

Seed the Firestore desk (includes this admin profile):

```bash
pnpm run desk:sync-firestore
```

## Local HTTPS

`pnpm dev` serves **https://localhost:3000**. Certificates live in `certs/` (not committed).

This machine uses **mkcert** so Chrome trusts localhost. After the first `pnpm dev`, **quit Chrome completely** (all windows) and open **https://localhost:3000** again. Production on Vercel uses a public certificate.

If Chrome still warns, install the local CA once:

```bash
brew install mkcert nss
mkcert -install
pnpm dev
```

To run HTTP instead: `pnpm run dev:http` and open **http://localhost:3000**.

## Firebase setup

1. **Web** — defaults in `src/lib/firebase-public.ts`, or override with `NEXT_PUBLIC_FIREBASE_*` in `.env.local`.
2. **Authentication** — Email/Password and Google; add **localhost** and your production host under **Authorized domains**.
3. **Firestore** — create the database; deploy rules:

```bash
pnpm dlx firebase-tools deploy --only firestore:rules
```

Signed-in users read and update `desks/presentation` under the rules (Blackworld pattern). No Vercel service account is required for login.

## Local Admin SDK (optional)

For push notifications or server-only tools, install a service account **outside the repo**:

```bash
pnpm run firebase:install-key -- ~/Downloads/trust-net-bank-*.json
```

On Vercel you can optionally set `FIREBASE_SERVICE_ACCOUNT` for push — not required for sign-in.

Check: `GET /api/health/firebase` → `productionReady: true` when the web config is present.

## Transactional email (optional)

Sign-in, deposit, and withdrawal alerts use [Resend](https://resend.com) when configured:

| Variable         | Purpose                                              |
| ---------------- | ---------------------------------------------------- |
| `RESEND_API_KEY` | API key from Resend                                  |
| `RESEND_FROM`    | Sender, e.g. `TrustNet Bank <notify@yourdomain.com>` |

Without these, the app runs normally and skips outbound mail.

## Deploy on Vercel

- **Root directory:** this folder (`trust bank`).
- **Env:** usually none required — bundled Firebase web config is enough.
- **HTTPS:** the app redirects `http://` → `https://` and sends HSTS + `upgrade-insecure-requests`. Always open **`https://trust-net-bank.vercel.app`** (or your custom domain with a valid TLS certificate in Vercel → Domains).
- Optional: `NEXT_PUBLIC_SITE_URL=https://your-domain.com` for canonical URLs in metadata.
- After deploy: add your `*.vercel.app` URL to Firebase **Authorized domains**, and deploy `firestore.rules` if you changed them.

Seed an empty Firestore desk once (if needed):

```bash
pnpm run desk:sync-firestore
```
