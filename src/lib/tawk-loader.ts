import { TAWK_SRC } from "@/lib/tawk";

let loadPromise: Promise<void> | null = null;

/** Mounts a host so Tawk draws inside the page instead of a floating green bubble. */
export function ensureTawkHost() {
  if (typeof document === "undefined") return;
  let host = document.getElementById("tawk-host");
  if (!host) {
    host = document.createElement("div");
    host.id = "tawk-host";
    host.className = "tawk-host";
    document.body.appendChild(host);
  }
  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_API.embedded = "tawk-host";
}

/** Loads tawk.to only over HTTPS when the user opens chat (avoids mixed-content on first paint). */
export function ensureTawkScript(): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve();
  ensureTawkHost();
  if (document.getElementById("tawk-embed")) return Promise.resolve();
  if (loadPromise) return loadPromise;

  loadPromise = new Promise<void>((resolve, reject) => {
    ensureTawkHost();
    window.Tawk_LoadStart = new Date();
    const script = document.createElement("script");
    script.id = "tawk-embed";
    script.async = true;
    script.src = TAWK_SRC;
    script.charset = "UTF-8";
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener("error", () => reject(new Error("chat")), { once: true });
    document.body.appendChild(script);
  }).catch(() => {
    loadPromise = null;
    return undefined;
  });

  return loadPromise;
}