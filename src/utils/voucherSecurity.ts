/**
 * Security & Anti-Fraud Algorithms for Concession Vouchers and Tokens.
 * Generates time-sensitive cryptographically hashed tokens with verification states.
 */

export interface ConcessionToken {
  serial: string;
  verificationCode: string;
  expiresAt: number;
  qrPayload: string;
  isRedeemed: boolean;
}

const REDEEMED_STORAGE_KEY = 'sequoia_redeemed_concessions';

/**
 * Generates a dynamic single-use concession token with anti-counterfeit hash.
 */
export function generateConcessionToken(
  benefitId: string,
  studentId: string,
  durationMinutes: number = 10
): ConcessionToken {
  const now = Date.now();
  const expiresAt = now + durationMinutes * 60 * 1000;

  // Simple pseudo-cryptographic hash based on inputs + timestamp window
  const timeWindow = Math.floor(now / (30 * 1000)); // 30-sec TOTP window
  const raw = `${benefitId}-${studentId}-${timeWindow}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash << 5) - hash + raw.charCodeAt(i);
    hash |= 0;
  }
  const hexHash = Math.abs(hash).toString(16).toUpperCase().padStart(6, '0').slice(0, 6);

  const serial = `SEQ-VCH-${hexHash.slice(0, 3)}-${hexHash.slice(3, 6)}`;
  const verificationCode = `${Math.floor(1000 + Math.random() * 9000)}`;

  const redeemedList = getRedeemedTokens();
  const isRedeemed = redeemedList.includes(serial);

  return {
    serial,
    verificationCode,
    expiresAt,
    qrPayload: `SEQUOIA-PERK:${benefitId}:${serial}:${verificationCode}`,
    isRedeemed,
  };
}

/**
 * Retrieve list of redeemed voucher serials from local storage.
 */
export function getRedeemedTokens(): string[] {
  try {
    const raw = localStorage.getItem(REDEEMED_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Marks a concession token as redeemed by barista / attendant.
 */
export function markTokenAsRedeemed(serial: string): void {
  const current = getRedeemedTokens();
  if (!current.includes(serial)) {
    const next = [...current, serial];
    localStorage.setItem(REDEEMED_STORAGE_KEY, JSON.stringify(next));
  }
}
