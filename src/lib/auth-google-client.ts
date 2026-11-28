"use client";

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { ensureFirebaseAuth } from "@/lib/firebase";

export async function googleIdToken(selectAccount = true) {
  const auth = await ensureFirebaseAuth();
  if (!auth) {
    throw new Error("Google sign-in is not configured. Add Firebase web config in settings.");
  }
  const provider = new GoogleAuthProvider();
  if (selectAccount) provider.setCustomParameters({ prompt: "select_account" });
  try {
    const result = await signInWithPopup(auth, provider);
    return {
      idToken: await result.user.getIdToken(),
      email: result.user.email?.trim().toLowerCase() ?? "",
      fullName: result.user.displayName?.trim() ?? "",
      photoUrl: result.user.photoURL ?? null,
      firebaseUid: result.user.uid,
    };
  } catch (error) {
    const code =
      typeof error === "object" && error && "code" in error ? String((error as { code: string }).code) : "";
    if (code === "auth/operation-not-allowed") {
      throw new Error("Google sign-in is not enabled for this Firebase project.");
    }
    if (code === "auth/popup-closed-by-user") {
      throw new Error("Sign-in cancelled.");
    }
    throw error;
  }
}