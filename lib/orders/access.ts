import crypto from 'crypto'
import type { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { isValidUUID } from '@/lib/utils'

export const GUEST_ORDERS_COOKIE = 'cbr_guest_orders'
const MAX_COOKIE_ORDERS = 20
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

function getSigningKey(): string {
  const raw =
    process.env.ORDER_ACCESS_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.RAZORPAY_KEY_SECRET ||
    'cobleroad-local-order-secret'
  return crypto.createHash('sha256').update(raw).digest('hex')
}

function signPayload(payload: string): string {
  return crypto.createHmac('sha256', getSigningKey()).update(payload).digest('base64url')
}

export function parseSignedGuestOrders(cookieVal?: string | null): Set<string> {
  const allowed = new Set<string>()
  if (!cookieVal) return allowed

  const dotIdx = cookieVal.lastIndexOf('.')
  if (dotIdx <= 0) return allowed

  const payload = cookieVal.slice(0, dotIdx)
  const signature = cookieVal.slice(dotIdx + 1)
  const expected = signPayload(payload)

  try {
    const sigBuf = Buffer.from(signature)
    const expBuf = Buffer.from(expected)
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return allowed
    }
  } catch {
    return allowed
  }

  for (const id of payload.split('|')) {
    if (isValidUUID(id)) {
      allowed.add(id)
    }
  }
  return allowed
}

export async function getAuthorizedGuestOrderIds(): Promise<Set<string>> {
  const cookieStore = await cookies()
  const val = cookieStore.get(GUEST_ORDERS_COOKIE)?.value
  return parseSignedGuestOrders(val)
}

export async function setGuestOrderAccessCookie(
  res: NextResponse,
  orderId: string
): Promise<void> {
  if (!isValidUUID(orderId)) return

  const existingIds = await getAuthorizedGuestOrderIds()
  const merged = [orderId, ...Array.from(existingIds).filter((id) => id !== orderId)].slice(
    0,
    MAX_COOKIE_ORDERS
  )
  const payload = merged.join('|')
  const signed = `${payload}.${signPayload(payload)}`

  res.cookies.set(GUEST_ORDERS_COOKIE, signed, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  })
}

export function canAccessOrder(params: {
  orderId: string
  orderUserId: string | null
  currentUserId: string | null
  isAdmin: boolean
  authorizedGuestOrderIds: Set<string>
}): boolean {
  if (params.isAdmin) return true
  if (params.orderUserId && params.currentUserId && params.orderUserId === params.currentUserId) {
    return true
  }
  if (params.authorizedGuestOrderIds.has(params.orderId)) {
    return true
  }
  return false
}
