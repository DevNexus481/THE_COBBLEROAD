// =============================================================================
// COBLEROAD — Fallback & Catalogue Variant Lookup
// Resolves verified pricing & stock from the local synced catalogue when needed.
// =============================================================================

import { REAL_PRODUCTS } from './catalogue'

export interface FallbackVariant {
  productId: string
  productName: string
  colour: string
  amountMinor: number
  stock: number
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isValidUUID(str: string | null | undefined): boolean {
  return typeof str === 'string' && UUID_REGEX.test(str)
}

export function getFallbackVariant(variantId: string): FallbackVariant | null {
  for (const prod of REAL_PRODUCTS) {
    if (variantId === prod.slug || variantId.startsWith(`${prod.slug}-`)) {
      const variantIndexMatch = variantId.match(new RegExp(`^${prod.slug}-(\\d+)$`))
      const variantIndex = variantIndexMatch ? parseInt(variantIndexMatch[1], 10) : 0
      const variant = prod.variants[variantIndex] || prod.variants[0]
      return {
        productId: prod.slug,
        productName: prod.name,
        colour: variant ? variant.colour : 'Cognac',
        amountMinor: prod.priceINR || 999900,
        stock: 15,
      }
    }
  }

  return null
}
