// Simple Token Bucket Rate Limiter (In-Memory)
// In production, use Redis (e.g., Upstash)

type TokenBucket = {
  tokens: number;
  lastRefill: number;
};

const buckets = new Map<string, TokenBucket>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key) || { tokens: limit, lastRefill: now };

  const elapsed = now - bucket.lastRefill;
  if (elapsed > windowMs) {
      bucket.tokens = limit;
      bucket.lastRefill = now;
  }

  if (bucket.tokens > 0) {
      bucket.tokens--;
      buckets.set(key, bucket);
      return true;
  }

  return false;
}
