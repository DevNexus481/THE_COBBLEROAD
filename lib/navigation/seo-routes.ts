// =============================================================================
// THE COBBLEROAD — Master Link & Canonical Route Registry
// Wired 1-to-1 from the user's master product/category/footer links file.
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
 * 1. Menu & Category URL Mapping (Case-insensitive)
 */
export const SEO_CATEGORY_MAP: Record<string, string> = {
  // BAGS & LUGGAGE
  '/unisex-bag': 'bags-and-luggage',
  '/unisex-bag/leather-backpack-travel-bag': 'bagpack',
  '/unisex-bag/the-cobbleroad-leather-handheld-bags-briefcase-bags-tote-bags': 'hand-held-bag',
  '/unisex-bag/travel-luggage-weekender-travel-bag': 'luggage-weekender',
  '/unisex-bag/leather-messenger-bags': 'messenger-bags',

  // WALLETS
  '/leather-wallets-and-accessories': 'wallets',
  '/leather-wallets-and-accessories/leather-travel-accessories': 'travel-accessories',
  '/leather-wallets-and-accessories/men-wallet-women-wallet': 'unisex-wallet',

  // AEIOU
  '/leather-wallet-leather-holster': 'aeiou',
  '/leather-wallet-leather-holster/leather-handroll-tube-joint-case': 'bad-boy-accessories',
  '/leather-wallet-leather-holster/leather-roll-tube': 'joint-case-tan',

  // THE HORECA & #PETCARE
  '/the-horeca': 'the-horeca',
  '/petcare': 'petcare',

  // GEAR / TOOL
  '/leather-gear': 'gear-tool',
  '/leather-gear/leather-camera-strap': 'camera-accessories',
  '/leather-gear/camera-accessories': 'camera-bag',
  '/leather-gear/lifestyle-style': 'lifestyle-and-travel',
}

/**
 * 2. Footer & Static Pages
 */
export const SEO_STATIC_MAP: Record<string, string> = {
  '/about-us-leather-the-cobbleroad-leather-bags-accessories': '/our-story',
  '/about-us': '/our-story',
  '/about': '/our-story',
  '/contact-us': '/contact',
  '/contact': '/contact',
}

/**
 * 3. Product Box URLs (All 42 boxes mapped to canonical /products/[slug])
 */
export const SEO_PRODUCT_MAP: Record<string, string> = {
  // BAGS & LUGGAGE
  '/unisex-bag/the-sambalpur-layover-duffle-bag': 'the-sambalpur-layover-duffle-bag',
  '/unisex-bag/2pack-laptop-bag-convertible': '2pack-laptop-bag-convertible',
  '/unisex-bag/2unfold-laptop-bag-the-cobbleroad': '2unfold-laptop-bag-the-cobbleroad',
  '/unisex-bag/the-leather-tote-bag': 'the-leather-tote-bag',
  '/unisex-bag/2face-backpack-tan': '2face-backpack-tan',
  '/unisex-bag/the-classic-leather-tote-bag': 'the-classic-leather-tote-bag',
  '/unisex-bag/the-drona-leather-backpack': 'the-drona-leather-backpack',
  '/unisex-bag/the-fanny-pack-leather-coal': 'the-fanny-pack-leather-coal',
  '/unisex-bag/the-fanny-pack-leather': 'the-fanny-pack-leather',
  '/unisex-bag/waist-bag-leather': 'waist-bag-leather',
  '/unisex-bag/leather-duffle-bag-with-shoe-compartment-black': 'leather-duffle-bag-with-shoe-compartment-black',
  '/unisex-bag/the-cobbleroad-leather-duffle-bag': 'the-cobbleroad-leather-duffle-bag',
  '/unisex-bag/the-legendary-bhisma-leather-roll-top-bag': 'the-legendary-bhisma-leather-roll-top-bag',
  '/unisex-bag/leather-camera-bag-nomad': 'leather-camera-bag-nomad',
  '/unisex-bag/leather-backpack-travel-backpack-riviera': 'leather-backpack-travel-backpack-riviera',
  '/unisex-bag/the-wanderer-backpack-leather-coal': 'the-wanderer-backpack-leather-coal',
  '/unisex-bag/the-wayfarer-leather-backpack': 'the-wayfarer-leather-backpack',
  '/unisex-bag/the-ek-lavya-leather-laptop-sleeve': 'the-ek-lavya-leather-laptop-sleeve',
  '/unisex-bag/the-leather-classic-old-school-rucksack-heritage': 'the-leather-classic-old-school-rucksack-heritage',
  '/unisex-bag/leather-dslr-camera-box': 'leather-dslr-camera-box',
  '/unisex-bag/the-slugger-leather-backpack': 'the-slugger-leather-backpack',
  '/unisex-bag/leather-messenger-bag': 'leather-messenger-bag',
  '/unisex-bag/leather-gym-bag-casual': 'leather-gym-bag-casual',
  '/unisex-bag/leather-gym-bag-barrel': 'leather-gym-bag-barrel',

  // WALLETS
  '/leather-wallets-and-accessories/leather-jewellery-box-accessories': 'leather-jewellery-box-accessories',
  '/leather-wallets-and-accessories/the-leather-wine-case-wine-tote-bag': 'the-leather-wine-case-wine-tote-bag',
  '/leather-wallets-and-accessories/the-leather-wine-case-tote-bag': 'the-leather-wine-case-tote-bag',
  '/leather-wallets-and-accessories/leather-watch-case-coal': 'leather-watch-case-coal',
  '/leather-wallets-and-accessories/leather-watch-case': 'leather-watch-case',
  '/leather-wallets-and-accessories/leather-watch-case-walnut': 'leather-watch-case-walnut',
  '/leather-wallets-and-accessories/leather-wallet-bifold-the-cobbleroad': 'leather-wallet-bifold-the-cobbleroad',
  '/leather-wallets-and-accessories/the-leather-3-ring-binder-with-pencil': 'the-leather-3-ring-binder-with-pencil',
  '/leather-wallets-and-accessories/the-leather-box-card-case': 'the-leather-box-card-case',
  '/leather-wallets-and-accessories/the-leather-bifold-wallet': 'the-leather-bifold-wallet',
  '/leather-wallets-and-accessories/the-leather-bifold-wallet-heritage': 'the-leather-bifold-wallet-heritage',
  '/leather-wallets-and-accessories/the-ultra-slim-leather-card-holder': 'the-ultra-slim-leather-card-holder',

  // AEIOU
  '/leather-wallet-leather-holster/the-leather-tobacco-wallet-pouch-the-cobbleroad': 'the-leather-tobacco-wallet-pouch-the-cobbleroad',
  '/leather-wallet-leather-holster/the-handroll-tube-joint-case-leather': 'the-handroll-tube-joint-case-leather',

  // GEAR / TOOL
  '/leather-gear/leather-camera-bag-nomad': 'leather-camera-bag-nomad',
  '/leather-gear/the-leather-wine-case-tote-bag': 'the-leather-wine-case-tote-bag',
  '/leather-gear/leather-mask-holder': 'leather-mask-holder',
  '/leather-gear/leather-neckband-holder': 'leather-neckband-holder',
  '/leather-gear/leather-dslr-camera-box': 'leather-dslr-camera-box',
}

/**
 * Resolves any incoming path and query params against the master link registry.
 */
export function matchSeoRoute(pathname: string, searchParams?: URLSearchParams): RouteResolution | null {
  const norm = normalizePath(pathname)

  // 1. Footer / Static Pages
  if (SEO_STATIC_MAP[norm]) {
    return { destinationPath: SEO_STATIC_MAP[norm] }
  }

  // 2. Query-based Product Boxes (?product_id=120, ?product_id=97)
  const productId = searchParams?.get('product_id')
  if (productId === '120') {
    return { destinationPath: '/products/the-ashwathama-briefcase' }
  }
  if (productId === '97') {
    return { destinationPath: '/products/the-nomad-backpack-leather-camera-coal' }
  }

  // 3. Direct Product Links
  if (SEO_PRODUCT_MAP[norm]) {
    return { destinationPath: `/products/${SEO_PRODUCT_MAP[norm]}` }
  }

  // 4. Menu / Category Links
  if (SEO_CATEGORY_MAP[norm]) {
    return {
      destinationPath: '/shop',
      destinationQuery: { category: SEO_CATEGORY_MAP[norm] },
    }
  }

  return null
}
