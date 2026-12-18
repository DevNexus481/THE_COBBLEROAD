// =============================================================================
// THE COBBLEROAD — Canonical Route Registry
// Cleared legacy external/scraped route mappings pending updated links file.
// =============================================================================

export interface RouteResolution {
  destinationPath: string
  destinationQuery?: Record<string, string>
}

/**
 * Normalizes a URL path: trims, removes trailing slash (except root), and lowercases.
 */
export function normalizePath(path: string): string {
  if (!path) return '/'
  let clean = path.trim()
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1)
  }
  return clean.toLowerCase()
}

/**
 * 1. Category & Menu URL Mapping (Cleared — awaiting new links file)
 */
export const SEO_CATEGORY_MAP: Record<string, string> = {}

/**
 * 2. Static Pages (About Us, Contact, etc.)
 */
export const SEO_STATIC_MAP: Record<string, string> = {
  '/about-us-leather-the-cobbleroad-leather-bags-accessories': '/our-story',
  '/about-us': '/our-story',
  '/contact-us': '/contact',
  '/contact': '/contact',
}

/**
 * 3. Product URLs Mapping (Cleared — awaiting new links file)
 */
export const SEO_PRODUCT_MAP: Record<string, string> = {}

/**
 * Resolves any incoming path against the active static/custom route registry.
 */
export function matchSeoRoute(pathname: string, _searchParams?: URLSearchParams): RouteResolution | null {
  const norm = normalizePath(pathname)

  if (SEO_STATIC_MAP[norm]) {
    return { destinationPath: SEO_STATIC_MAP[norm] }
  }

  if (SEO_PRODUCT_MAP[norm]) {
    return { destinationPath: `/products/${SEO_PRODUCT_MAP[norm]}` }
  }

  if (SEO_CATEGORY_MAP[norm]) {
    return {
      destinationPath: '/shop',
      destinationQuery: { category: SEO_CATEGORY_MAP[norm] },
    }
  }

  return null
}
