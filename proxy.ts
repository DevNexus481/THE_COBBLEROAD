import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { matchSeoRoute } from '@/lib/navigation/seo-routes'

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl

  // Ignore static assets, images, and internal routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/images') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  // Check SEO Route Mapping (Rewrites legacy/canonical indexed paths)
  const seoMatch = matchSeoRoute(pathname, searchParams)
  let response: NextResponse

  if (seoMatch) {
    const url = request.nextUrl.clone()
    url.pathname = seoMatch.destinationPath
    if (seoMatch.destinationQuery) {
      for (const [key, val] of Object.entries(seoMatch.destinationQuery)) {
        url.searchParams.set(key, val)
      }
    }
    response = NextResponse.rewrite(url)
  } else {
    response = NextResponse.next()
  }

  // 1. Check if user already set their preferred currency or edge already resolved
  const existingCurrencyCookie = request.cookies.get('cobleroad_currency')?.value
  const headerCountry =
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    request.headers.get('x-country-code')

  if (!existingCurrencyCookie) {
    const detectedCountry = headerCountry || 'IN'
    const isInternational = detectedCountry !== 'IN'
    const defaultCurrency = isInternational ? 'USD' : 'INR'
    const defaultMarket = isInternational ? 'INTL' : 'IN'

    // Set cookies with 1 year expiration
    response.cookies.set('cobleroad_currency', defaultCurrency, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    })
    response.cookies.set('cobleroad_market', defaultMarket, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    })
    response.cookies.set('cobleroad_country', detectedCountry, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    })
    if (headerCountry) {
      response.cookies.set('cobleroad_geo_source', 'edge', {
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
        sameSite: 'lax',
      })
    }
  }

  return response
}

export const middleware = proxy

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
