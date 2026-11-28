/** Tawk.to — property + widget slug from your embed snippet (not the API key). */
export const TAWK_PROPERTY_ID =
  process.env.NEXT_PUBLIC_TAWK_PROPERTY_ID?.trim() || "6b0b23661e90b93cfcffae25";

export const TAWK_WIDGET_ID =
  process.env.NEXT_PUBLIC_TAWK_WIDGET_ID?.trim() || "1k8ho4ij8";

/** REST / secure-mode key (server only — never NEXT_PUBLIC_). */
export function tawkApiKey() {
  const key = process.env.TAWK_API_KEY?.trim();
  return key || undefined;
}

export const TAWK_SRC = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;