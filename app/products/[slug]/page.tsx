import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProductBySlug } from '@/lib/products/queries'
import { ProductDetailInteractive } from '@/components/storefront/ProductDetailInteractive'
import { PRODUCT_BY_SLUG } from '@/lib/products/catalogue'

// Fallback product data (used when Supabase is not configured or product not in DB yet)
// Includes all 14 real products from the BAG AND LUGGAGE catalogue
const DEMO_PRODUCTS: Record<string, {
  name: string; desc: string; shortDesc: string; price: number; image: string;
  personalisable: boolean; colour: string; stock: number; material: string | null;
}> = Object.fromEntries(
  Object.values(PRODUCT_BY_SLUG).map((p) => [
    p.slug,
    {
      name: p.name,
      desc: p.description,
      shortDesc: p.shortDescription,
      price: p.priceINR,
      image: p.primaryImage,
      personalisable: p.personalisable,
      colour: p.variants[0]?.colour ?? 'Cognac',
      stock: 10,
      material: p.material,
    },
  ])
)

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  const demo = DEMO_PRODUCTS[slug]

  const name = product?.name ?? demo?.name ?? 'Product'
  const desc = product?.seo_description ?? product?.short_description ?? demo?.shortDesc ?? ''

  return {
    title: product?.seo_title ?? `${name} — THE COBBLEROAD`,
    description: desc,
    openGraph: {
      title: name,
      description: desc,
      images: product?.images[0]?.url ? [{ url: product.images[0].url }] : [],
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params

  // Try live DB first
  const product = await getProductBySlug(slug)

  // Fall back to demo data
  const demoData = DEMO_PRODUCTS[slug]

  if (!product && !demoData) {
    notFound()
  }

  const isDemo = !product
  const isAeiou =
    PRODUCT_BY_SLUG[slug]?.collections?.includes('aeiou') ||
    slug === 'joint-case-tan' ||
    slug === 'winchester-rogue-edc-holster' ||
    slug === 'occult-sigil-leather-flask' ||
    slug === 'devils-trap-leather-valet-tray' ||
    slug === 'hunters-grimoire-leather-journal'

  return (
    <div
      className={isAeiou ? 'theme-aeiou-gothic' : undefined}
      style={{
        backgroundColor: isAeiou ? '#0c0a09' : 'var(--colour-paper)',
        minHeight: '80vh',
        transition: 'background-color 0.3s ease',
      }}
    >
      {/* Demo notice */}
      {isDemo && (
        <div
          className="demo-notice"
          style={{ justifyContent: 'center', textAlign: 'center' }}
        >
          <span>ℹ</span>
          <span>
            <strong>Demo product.</strong> Connect Supabase to display live product data.
            This product is in draft status and cannot be purchased.
          </span>
        </div>
      )}

      <div className="container-site" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
        <ProductDetailInteractive
          product={
            product
              ? {
                  ...product,
                  // Inject real gallery images from catalogue when Supabase has no images yet
                  ...(!product.images || product.images.length === 0
                    ? (() => {
                        const catalogueProduct = PRODUCT_BY_SLUG[slug]
                        if (catalogueProduct) {
                          return {
                            images: catalogueProduct.gallery.map((url, i) => ({
                              id: `real-${slug}-${i}`,
                              product_id: product.id,
                              variant_id: null,
                              url,
                              alt: `${catalogueProduct.name} — View ${i + 1}`,
                              sort_order: i + 1,
                              is_primary: i === 0,
                              status: 'approved' as const,
                              created_at: new Date().toISOString(),
                            })),
                          }
                        }
                        return {}
                      })()
                    : {}),
                }
              : (() => {
                  const catalogueProduct = PRODUCT_BY_SLUG[slug]
                  if (catalogueProduct) {
                    return {
                      id: slug,
                      slug: slug,
                      name: catalogueProduct.name,
                      short_description: catalogueProduct.shortDescription,
                      description: catalogueProduct.description,
                      seo_title: `${catalogueProduct.name} — THE COBBLEROAD`,
                      seo_description: catalogueProduct.shortDescription,
                      status: 'published' as const,
                      is_featured: catalogueProduct.featured,
                      is_demo: false,
                      personalisation: catalogueProduct.personalisable ? {
                        enabled: true,
                        label: 'Complimentary Monogramming',
                        max_chars: 3,
                        allowed_pattern: '^[A-Z0-9]{1,3}$',
                        styles: ['blind', 'gold', 'silver'],
                        placement: {
                          x_percent: 50,
                          y_percent: 68,
                          scale: 1.0,
                          rotation_deg: 0,
                          max_width_percent: 55,
                        },
                      } : null,
                      images: catalogueProduct.gallery.map((url, i) => ({
                        id: `real-${slug}-${i}`,
                        product_id: slug,
                        variant_id: null,
                        url,
                        alt: `${catalogueProduct.name} — View ${i + 1}`,
                        sort_order: i + 1,
                        is_primary: i === 0,
                        status: 'approved' as const,
                        created_at: new Date().toISOString(),
                      })),
                      variants: catalogueProduct.variants.map((v, idx) => ({
                        id: `${slug}-v${idx + 1}`,
                        product_id: slug,
                        colour: v.colour,
                        colour_hex: v.colourHex,
                        sku: v.sku,
                        stock_quantity: 10,
                        prices: [{
                          id: `price-${slug}-${idx}`,
                          currency: 'INR' as const,
                          amount_minor: catalogueProduct.priceINR,
                        }],
                        images: [],
                      })),
                    } as any
                  }
                  return null
                })()
          }
          demoData={
            demoData
              ? {
                  name: demoData.name,
                  desc: demoData.desc,
                  shortDesc: demoData.shortDesc,
                  price: demoData.price,
                  image: demoData.image,
                  personalisable: demoData.personalisable,
                  colour: demoData.colour,
                  stock: demoData.stock,
                  material: demoData.material,
                  variantId: `${slug}-v1`,
                  productId: slug,
                }
              : undefined
          }
          isDemo={isDemo}
        />
      </div>
    </div>
  )
}

