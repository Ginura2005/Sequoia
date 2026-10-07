interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitStorage: Map<string, RateLimitRecord> = new Map();

/**
 * Checks if an action is permitted within a specified rate limit window.
 *
 * @param key Unique key for the rate-limited action (e.g. 'booking_user123', 'feedback_submit')
 * @param maxAttempts Maximum allowable attempts within the window
 * @param windowMs Time window in milliseconds
 * @returns Object with allowed flag, remaining attempts, and retryAfterSec
 */
export function checkRateLimit(
  key: string,
  maxAttempts: number = 5,
  windowMs: number = 60000
): {
  allowed: boolean;
  remainingAttempts: number;
  retryAfterSec: number;
} {
  const now = Date.now();
  let record = rateLimitStorage.get(key);

  if (!record) {
    record = { timestamps: [] };
    rateLimitStorage.set(key, record);
  }

  // Filter out timestamps outside the active window
  record.timestamps = record.timestamps.filter((ts) => now - ts < windowMs);

  if (record.timestamps.length >= maxAttempts) {
    const oldest = record.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSec
    };
  }

  // Register current attempt
  record.timestamps.push(now);
  return {
    allowed: true,
    remainingAttempts: maxAttempts - record.timestamps.length,
    retryAfterSec: 0
  };
}

/**
 * Reset a rate limit key (e.g., after successful verification).
 */
export function resetRateLimit(key: string): void {
  rateLimitStorage.delete(key);
}
