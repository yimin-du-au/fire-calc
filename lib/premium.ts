const STORAGE_KEY = "firepath_premium";

export interface PremiumToken {
  unlocked: boolean;
  customerId?: string;
  sessionId?: string;
  ts?: number;
}

export function isPremiumUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return false;
  if (raw === "true") return true; // legacy compat
  try {
    return JSON.parse(raw).unlocked === true;
  } catch {
    return false;
  }
}

export function unlockPremium(meta?: Partial<PremiumToken>): void {
  const token: PremiumToken = { unlocked: true, ts: Date.now(), ...meta };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(token));
}

export function lockPremium(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function getPremiumMeta(): PremiumToken | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  if (raw === "true") return { unlocked: true };
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getCustomerId(): string | null {
  return getPremiumMeta()?.customerId ?? null;
}
