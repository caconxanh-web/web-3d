interface BucketEntry {
  day: string;
  count: number;
}

const store = new Map<string, BucketEntry>();

function getUtcDayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
}

export function checkRateLimit(
  ip: string,
  bucket: string,
  limit: number,
  now = new Date(),
): RateLimitResult {
  const day = getUtcDayKey(now);
  const key = `${bucket}:${ip}`;
  const existing = store.get(key);

  if (!existing || existing.day !== day) {
    if (limit <= 0) {
      return { allowed: false, remaining: 0, limit };
    }
    store.set(key, { day, count: 1 });
    return { allowed: true, remaining: Math.max(0, limit - 1), limit };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, limit };
  }

  existing.count += 1;
  return { allowed: true, remaining: Math.max(0, limit - existing.count), limit };
}

export function resetRateLimitsForTest(): void {
  store.clear();
}

export function getClientIp(headers: Record<string, string | string[] | undefined>): string {
  const fwd = headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  if (Array.isArray(fwd) && fwd[0]) {
    return fwd[0].split(',')[0].trim();
  }
  const realIp = headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim();
  }
  return 'unknown';
}
