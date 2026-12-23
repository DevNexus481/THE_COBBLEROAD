import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProductBySlug } from '@/lib/products/queries'
import { ProductDetailInteractive } from '@/components/storefront/ProductDetailInteractive'

export const dynamic = 'force-dynamic'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  const name = product?.name ?? 'Product'
  const desc = product?.seo_description ?? product?.short_description ?? ''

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
  const product = await getProductBySlug(slug)

  if (!product) {
    notFound()
  }

  const isAeiou =
    product.collections?.some((c) => c.slug === 'aeiou') ||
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
      <div className="container-site" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
        <ProductDetailInteractive product={product} isDemo={Boolean(product.is_demo)} />
      </div>
    </div>
  )
}

