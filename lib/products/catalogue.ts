// =============================================================================
// COBLEROAD — Real Product Catalogue
// Single source of truth mirrored cleanly into Supabase (42 products)
// =============================================================================

import SCRAPED_ITEMS from './scraped-catalogue.json'

export interface CatalogueVariant {
  colour: string
  colourHex: string
  /** relative URL from /public */
  imageUrl: string
  /** SKU pattern: CBR-{ABBR}-{NUM} */
  sku: string
}

export interface CatalogueProduct {
  /** Unique SEO slug — maps to /products/[slug] */
  slug: string
  name: string
  shortDescription: string
  description: string
  /** Primary image — first gallery image */
  primaryImage: string
  /** Full gallery (local /public paths) */
  gallery: string[]
  /** Colour variants. If single colour, array with one entry */
  variants: CatalogueVariant[]
  /** Collection slugs this product belongs to */
  collections: string[]
  /** INR price in paise (amount_minor) */
  priceINR: number
  /** Whether personalisation (monogram/initials) is supported */
  personalisable: boolean
  /** Featured on homepage? */
  featured: boolean
  /** Material description */
  material: string
}

// Map synced catalogue items into CatalogueProduct format
export const SCRAPED_PRODUCTS: CatalogueProduct[] = (SCRAPED_ITEMS as any[]).map((item, idx) => {
  const nameLower = (item.name || '').toLowerCase()
  const colour = nameLower.includes('tan')
    ? 'Tan'
    : nameLower.includes('coal') || nameLower.includes('black')
    ? 'Black'
    : nameLower.includes('green')
    ? 'Olive Green'
    : nameLower.includes('walnut')
    ? 'Walnut'
    : nameLower.includes('mocha')
    ? 'Mocha'
    : 'Cognac'

  const colourHex =
    colour === 'Tan'
      ? '#C58F49'
      : colour === 'Black'
      ? '#1A1817'
      : colour === 'Olive Green'
      ? '#4F5D3E'
      : colour === 'Walnut'
      ? '#5C3826'
      : colour === 'Mocha'
      ? '#422B1E'
      : '#9A633F'

  const primary = item.primaryImage || (item.gallery && item.gallery[0]) || '/images/products/2pack-laptop-bag-convertible/2pack-laptop-bag-convertible-cover.png'

  return {
    slug: item.slug,
    name: item.name,
    shortDescription: item.shortDescription || item.description?.slice(0, 160) || '',
    description: item.description || '',
    primaryImage: primary,
    gallery: item.gallery && item.gallery.length > 0 ? item.gallery : [primary],
    variants: [
      {
        colour,
        colourHex,
        imageUrl: primary,
        sku: `CBR-${item.slug.replace(/[^a-z0-9]/gi, '').slice(0, 4).toUpperCase()}-${String(idx + 1).padStart(3, '0')}`,
      },
    ],
    collections: Array.from(new Set([...(item.collections || []), item.category, item.subcategory].filter(Boolean))),
    priceINR: item.priceINR || 120000,
    personalisable: item.personalisable ?? true,
    featured: Boolean(item.featured),
    material: item.material || 'Genuine full-grain leather',
  }
})

export const REAL_PRODUCTS: CatalogueProduct[] = SCRAPED_PRODUCTS

/** Quick lookup by slug (case-insensitive) */
export const PRODUCT_BY_SLUG: Record<string, CatalogueProduct> = Object.fromEntries([
  ...REAL_PRODUCTS.map((p) => [p.slug, p]),
  ...REAL_PRODUCTS.map((p) => [p.slug.toLowerCase(), p]),
  ...REAL_PRODUCTS.map((p) => [p.slug.toUpperCase(), p]),
])

/** Featured products for homepage */
export const FEATURED_PRODUCTS = REAL_PRODUCTS.filter((p) => p.featured)

/** Products by collection slug */
export function getProductsByCollection(collectionSlug: string): CatalogueProduct[] {
  return REAL_PRODUCTS.filter((p) => p.collections.includes(collectionSlug))
}

/** All unique collection slugs */
export const ALL_COLLECTION_SLUGS = [...new Set(REAL_PRODUCTS.flatMap((p) => p.collections))]
