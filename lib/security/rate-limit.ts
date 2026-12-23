import type { NextRequest } from 'next/server'

interface RateBucket {
  timestamps: number[]
}

const globalForRateLimit = globalThis as typeof globalThis & {
  __cobleroadRateBuckets?: Map<string, RateBucket>
}

const buckets = globalForRateLimit.__cobleroadRateBuckets ?? new Map<string, RateBucket>()
globalForRateLimit.__cobleroadRateBuckets = buckets

export function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for')
  if (fwd) {
    return fwd.split(',')[0].trim() || 'unknown'
  }
  return req.headers.get('x-real-ip') || 'unknown'
}

/**
 * Sliding-window in-memory rate limiter for API routes.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number } {
  const now = Date.now()
  const cutoff = now - windowMs
  const existing = buckets.get(key)
  const fresh = (existing?.timestamps ?? []).filter((t) => t > cutoff)

  if (fresh.length >= limit) {
    buckets.set(key, { timestamps: fresh })
    return { allowed: false, remaining: 0 }
  }

  fresh.push(now)
  buckets.set(key, { timestamps: fresh })

  // Opportunistic prune to keep memory bounded
  if (buckets.size > 2000) {
    for (const [k, v] of buckets.entries()) {
      if (v.timestamps.length === 0 || v.timestamps[v.timestamps.length - 1] < cutoff) {
        buckets.delete(k)
      }
    }
  }

  return { allowed: true, remaining: Math.max(0, limit - fresh.length) }
}
