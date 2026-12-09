interface Entry {
  count: number;
  resetAt: number;
}

// Module-level, in-memory. Resets on process restart / serverless cold
// start -- acceptable for this demo; a shared store (e.g. Upstash Redis)
// would be needed for multi-instance production rate limiting.
const attempts = new Map<string, Entry>();

export interface RateLimitOptions {
  max: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
}

export function checkRateLimit(
  key: string,
  options: RateLimitOptions,
  now: number = Date.now()
): RateLimitResult {
  const entry = attempts.get(key);

  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + options.windowMs });
    return { allowed: true, remaining: options.max - 1 };
  }

  if (entry.count >= options.max) {
    return { allowed: false, remaining: 0 };
  }

  entry.count += 1;
  return { allowed: true, remaining: options.max - entry.count };
}

export function resetRateLimit(key: string): void {
  attempts.delete(key);
}

/** Test-only: clears all tracked keys so tests don't bleed into each other. */
export function __clearAllRateLimits(): void {
  attempts.clear();
}
