import { NextRequest, NextResponse } from 'next/server'
import { getPublishedProducts } from '@/lib/products/queries'
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit'
import { getServerCurrency } from '@/lib/currency/server'
import { calculateProductPrice } from '@/lib/currency'

export async function GET(req: NextRequest) {
  const ip = getClientIp(req)
  const rl = checkRateLimit(`search:${ip}`, 60, 60_000)
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
  }

  const q = req.nextUrl.searchParams.get('q')?.trim() || ''
  const limitParam = parseInt(req.nextUrl.searchParams.get('limit') || '8', 10)
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 24) : 8
  const currencyParam = req.nextUrl.searchParams.get('currency')
  const currency = currencyParam === 'USD' ? 'USD' : currencyParam === 'INR' ? 'INR' : await getServerCurrency()

  const { products } = await getPublishedProducts({
    search: q || undefined,
    currency,
    limit,
  })

  const items = products.map((p) => {
    const prices = p.variants[0]?.prices ?? []
    const exact = prices.find((pr) => pr.currency === currency)
    const inr = prices.find((pr) => pr.currency === 'INR') || prices[0]
    const priceMinor = exact
      ? exact.amount_minor
      : inr
        ? calculateProductPrice(inr.amount_minor, currency)
        : 0

    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      shortDescription: p.short_description,
      imageUrl: p.primary_image?.url || p.variants[0]?.image_url || null,
      priceMinor,
      currency,
    }
  })

  return NextResponse.json({ items })
}
