export type AlertPrefs = {
  transfers: boolean;
  security: boolean;
  statements: boolean;
};

export const DEFAULT_ALERT_PREFS: AlertPrefs = {
  transfers: true,
  security: true,
  statements: true,
};

export type NotifyChannel = "admin" | "transfer" | "security" | "statement" | "system";

export function parseAlertPrefs(raw: string | null | undefined): AlertPrefs {
  if (!raw) return { ...DEFAULT_ALERT_PREFS };
  try {
    const parsed = JSON.parse(raw) as Partial<AlertPrefs>;
    return {
      transfers: parsed.transfers !== false,
      security: parsed.security !== false,
      statements: parsed.statements !== false,
    };
  } catch {
    return { ...DEFAULT_ALERT_PREFS };
  }
}

export function serializeAlertPrefs(prefs: AlertPrefs) {
  return JSON.stringify(prefs);
}

export function channelAllowsPush(channel: NotifyChannel | null | undefined, prefs: AlertPrefs) {
  if (channel === "admin") return true;
  if (channel === "security") return prefs.security;
  if (channel === "statement") return prefs.statements;
  if (channel === "system") return prefs.transfers;
  return prefs.transfers;
}