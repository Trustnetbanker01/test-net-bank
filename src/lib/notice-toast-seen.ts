const PREFIX = "bw-notice-alerted";

/** IDs we already surfaced in a toast or inbox-live chip this browser session. */
export function alertedNotes(userId: string): Set<string> {
  if (typeof window === "undefined" || !userId) return new Set();
  try {
    const raw = sessionStorage.getItem(`${PREFIX}:${userId}`);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === "string"));
  } catch {
    return new Set();
  }
}

export function markNotesAlerted(userId: string, ids: Iterable<string>) {
  if (typeof window === "undefined" || !userId) return;
  const set = alertedNotes(userId);
  for (const id of ids) set.add(id);
  sessionStorage.setItem(`${PREFIX}:${userId}`, JSON.stringify([...set].slice(-600)));
}