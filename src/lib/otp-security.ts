import { createHash, randomInt, timingSafeEqual } from "crypto";

export const OTP_TTL_MS = 24 * 60 * 60 * 1000;

export function generateOtpCode(): string {
  return String(randomInt(100_000, 1_000_000));
}

export function hashOtp(code: string): string {
  return createHash("sha256").update(code.trim()).digest("hex");
}

export function verifyOtpCode(storedHash: string | null | undefined, given: string): boolean {
  if (!storedHash) return false;
  const digits = given.replace(/\s/g, "");
  if (!/^\d{6}$/.test(digits)) return false;
  const hash = hashOtp(digits);
  try {
    return timingSafeEqual(Buffer.from(storedHash), Buffer.from(hash));
  } catch {
    return false;
  }
}

export function otpExpired(expiresAt: Date, now = Date.now()): boolean {
  return expiresAt.getTime() <= now;
}

export function otpRemainingMs(expiresAt: Date, now = Date.now()): number {
  return Math.max(0, expiresAt.getTime() - now);
}

export function formatOtpCountdown(expiresAt: Date, now = Date.now()): string {
  const total = Math.floor(otpRemainingMs(expiresAt, now) / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}