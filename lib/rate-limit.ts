type RateEntry = { count: number; resetAt: number };

const entries = new Map<string, RateEntry>();
const MAX_REQUESTS = Number(process.env.RATE_LIMIT_MAX || 10);
const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 60000);

export function rateLimit(key: string) {
  const now = Date.now();
  const existing = entries.get(key);

  if (!existing || existing.resetAt <= now) {
    entries.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: Math.max(0, MAX_REQUESTS - 1), retryAfterSeconds: 0 };
  }

  if (existing.count >= MAX_REQUESTS) {
    return { allowed: false, remaining: 0, retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000) };
  }

  existing.count += 1;
  entries.set(key, existing);
  return { allowed: true, remaining: Math.max(0, MAX_REQUESTS - existing.count), retryAfterSeconds: 0 };
}
