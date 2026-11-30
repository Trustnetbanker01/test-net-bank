import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { createUserWithEmailAndPassword, getAuth, sendEmailVerification, signOut, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { publicFirebaseConfig } from "@/lib/firebase-public";

export type FirebaseWebConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  measurementId?: string;
};

let runtimeConfig: FirebaseWebConfig | null = null;
let loadingConfig: Promise<FirebaseWebConfig | null> | null = null;

function isWebConfig(value: unknown): value is FirebaseWebConfig {
  if (!value || typeof value !== "object") return false;
  const row = value as FirebaseWebConfig;
  return (
    typeof row.apiKey === "string" &&
    Boolean(row.apiKey.trim()) &&
    typeof row.authDomain === "string" &&
    Boolean(row.authDomain.trim()) &&
    typeof row.projectId === "string" &&
    Boolean(row.projectId.trim()) &&
    typeof row.appId === "string" &&
    Boolean(row.appId.trim())
  );
}

function completeWebConfig(config: FirebaseWebConfig): FirebaseWebConfig | null {
  return isWebConfig(config) ? config : null;
}

function bundledFirebaseConfig(): FirebaseWebConfig | null {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
  return completeWebConfig({
    apiKey: apiKey ?? "",
    authDomain: authDomain ?? "",
    projectId: projectId ?? "",
    appId: appId ?? "",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || undefined,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || undefined,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || undefined,
  });
}

function runtimeFirebaseConfig(): FirebaseWebConfig | null {
  const apiKey = process.env.FIREBASE_API_KEY;
  const authDomain = process.env.FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const appId = process.env.FIREBASE_APP_ID;
  return completeWebConfig({
    apiKey: apiKey ?? "",
    authDomain: authDomain ?? "",
    projectId: projectId ?? "",
    appId: appId ?? "",
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || undefined,
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || undefined,
    measurementId: process.env.FIREBASE_MEASUREMENT_ID || undefined,
  });
}

export function firebaseWebConfig(): FirebaseWebConfig | null {
  return runtimeConfig ?? bundledFirebaseConfig() ?? publicFirebaseConfig;
}

export function firebaseServerConfig(): FirebaseWebConfig {
  return (
    runtimeConfig ??
    bundledFirebaseConfig() ??
    runtimeFirebaseConfig() ??
    publicFirebaseConfig
  );
}

/** Loads the active web config from the server before Firebase initializes. */
export function ensureFirebaseConfig() {
  if (runtimeConfig) return Promise.resolve(runtimeConfig);
  if (typeof window === "undefined") return Promise.resolve(firebaseWebConfig());
  if (!loadingConfig) {
    loadingConfig = fetch("/api/firebase-config", { cache: "no-store" })
      .then((res) => (res.ok ? res.text() : ""))
      .then((text) => {
        const start = text.indexOf("=");
        const end = text.lastIndexOf(";");
        if (start < 0 || end <= start) return null;
        const parsed = JSON.parse(text.slice(start + 1, end)) as unknown;
        return isWebConfig(parsed) ? parsed : null;
      })
      .then((config) => {
        runtimeConfig = config ?? firebaseWebConfig();
        return runtimeConfig;
      })
      .catch(() => {
        runtimeConfig = firebaseWebConfig();
        return runtimeConfig;
      })
      .finally(() => {
        loadingConfig = null;
      });
  }
  return loadingConfig;
}

export function ensureFirebaseAuth() {
  return ensureFirebaseConfig().then(() => firebaseAuth());
}

/** Where account emails return after Firebase finishes the link. */
export function authReturnSettings() {
  return {
    url: `${window.location.origin}/login`,
    handleCodeInApp: false as const,
  };
}

export function firebaseApp(): FirebaseApp | null {
  const config = firebaseWebConfig();
  if (!config) return null;
  const existing = getApps().find((app) => app.name === "[DEFAULT]");
  return existing ?? initializeApp(config);
}

export function firebaseAuth(): Auth | null {
  const app = firebaseApp();
  return app ? getAuth(app) : null;
}

/** A second Firebase app. Signing in here leaves the desk session signed out. */
export async function namedFirebaseAuth(name: string) {
  await ensureFirebaseConfig();
  const config = firebaseWebConfig();
  if (!config) throw new Error("Sign-in is not available right now.");
  const existing = getApps().find((app) => app.name === name);
  const app = existing ?? initializeApp(config, name);
  return getAuth(app);
}

export function firebaseDb(): Firestore | null {
  const app = firebaseApp();
  return app ? getFirestore(app) : null;
}

/** Creates a sign-in on a second app so the current desk session stays signed in. */
export async function createPresentationUser(email: string, password: string) {
  await ensureFirebaseConfig();
  const config = firebaseWebConfig();
  if (!config) throw new Error("Sign-in is not available, so this account cannot be opened.");
  const name = "trustnet-provision";
  const existing = getApps().find((app) => app.name === name);
  const app = existing ?? initializeApp(config, name);
  const auth = getAuth(app);
  try {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (typeof window !== "undefined") {
      await sendEmailVerification(credential.user, authReturnSettings()).catch(() => {});
    }
  } finally {
    await signOut(auth).catch(() => {});
  }
}
