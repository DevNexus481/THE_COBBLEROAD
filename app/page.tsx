import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Truck, RefreshCw, Shield, Leaf } from 'lucide-react'
import { ProductGridCard } from '@/components/storefront/ProductGridCard'
import PerspectiveTunnelHero from '@/components/ui/perspective-tunnel-hero'
import { FlipWords } from '@/components/ui/flip-words'
import { Marquee } from '@/components/ui/marquee'
import { AmbientHeroSpotlight } from '@/components/ui/spotlight'
import { ScrollReveal } from '@/components/ui/scroll-reveal'
import { getPublishedProducts } from '@/lib/products/queries'
import { FEATURED_PRODUCTS } from '@/lib/products/catalogue'

export const metadata: Metadata = {
  title: 'THE COBBLEROAD — Premium Genuine Leather Bags & Accessories',
  description:
    'Discover THE COBBLEROAD — genuine leather bags, briefcases, totes, backpacks, and small leather goods for India and beyond. Built to carry a lifetime.',
}

const TRUST_ITEMS = [
  {
    icon: <Truck size={18} strokeWidth={1.5} />,
    label: 'Free Shipping',
    sub: 'All over India',
  },
  {
    icon: <RefreshCw size={18} strokeWidth={1.5} />,
    label: 'Easy Returns',
    sub: '14-Day policy',
  },
  {
    icon: <Shield size={18} strokeWidth={1.5} />,
    label: 'Lifetime Guarantee',
    sub: 'On craftsmanship',
  },
  {
    icon: <Leaf size={18} strokeWidth={1.5} />,
    label: 'Premium Leather',
    sub: 'Built to last',
  },
]

export default async function HomePage() {
  const { products: liveProducts } = await getPublishedProducts({ limit: 24 })
  const hasLive = liveProducts && liveProducts.length >= 18

  const featuredItems = hasLive
    ? liveProducts.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      desc: p.short_description,
      isNew: p.is_featured,
      isDemo: Boolean(p.is_demo),
      personalisable: Boolean(p.personalisation?.enabled),
      primaryImage: p.primary_image || { id: p.id, url: '/images/products/real/unfold-laptop-bag/unfold-laptop-bag-01.png', alt: p.name },
      variants: p.variants as any,
    }))
    : FEATURED_PRODUCTS.map((p, i) => ({
      id: p.slug,
      slug: p.slug,
      name: p.name,
      desc: p.shortDescription,
      isNew: p.featured,
      isDemo: false,
      personalisable: p.personalisable,
      primaryImage: { id: `${p.slug}-img`, url: p.primaryImage, alt: p.name },
      variants: p.variants.map((v, vi) => ({
        id: `${p.slug}-${v.sku}`,
        colour: v.colour,
        colour_hex: v.colourHex,
        image_url: v.imageUrl,
        stock_quantity: 10,
        prices: [{ id: `price-${i}-${vi}`, currency: 'INR' as const, amount_minor: p.priceINR }],
      })),
    }))

  // 3 rows before craft section (3 cols x 3 rows = 9 products)
  const firstNine = featuredItems.slice(0, 9)
  // 3 rows after craft section (3 cols x 3 rows = 9 products)
  const nextNine = featuredItems.slice(9, 18)

  return (
    <>
      {/* ===== HERO WITH 21ST FLIP-WORDS, SHINY BADGE & AMBIENT SPOTLIGHT ===== */}
      <section className="hero" aria-label="Hero">
        <div className="hero__bg" aria-hidden="true">
          <Image
            src="/images/products/real/weekender-duffle/weekender-duffle-15.png"
            alt="THE COBBLEROAD genuine handcrafted leather bag"
            fill
            priority
            quality={92}
            sizes="100vw"
            style={{ objectFit: 'cover', objectPosition: 'center 35%' }}
          />
        </div>
        <div className="hero__overlay" aria-hidden="true" />

        {/* 21st Ambient Interactive Spotlight */}
        <AmbientHeroSpotlight />

        {/* Content */}
        <div className="container-site hero__content" style={{ paddingTop: '3.5rem', paddingBottom: '5.5rem', zIndex: 2 }}>
          {/* Brand Atelier Insignia Seal */}
          <div className="hero__seal" style={{ marginBottom: '1.25rem', display: 'inline-block' }}>
            <Image
              src="/images/brand/cobbleroad-hero-seal-white.png"
              alt="THE COBBLEROAD — Since २०१३ — New Delhi"
              width={150}
              height={73}
              priority
              style={{
                width: 'auto',
                height: '58px',
                objectFit: 'contain',
                opacity: 0.95,
                filter: 'drop-shadow(0 2px 12px rgba(0, 0, 0, 0.5))',
              }}
            />
          </div>

          <span className="hero__eyebrow">Leather Since Ages.</span>

          <h1 className="hero__title">
            Made to Carry<br />
            <span className="hero__title-accent">
              <FlipWords
                words={[
                  'a Lifetime.',
                  'Your Legacy.',
                  'Every Journey.',
                  'Quiet Luxury.',
                  'Pure Craft.',
                ]}
                duration={3400}
              />
            </span>
          </h1>

          <p className="hero__body">
            Timeless leather goods for a more meaningful journey.
          </p>

          <div className="hero__actions">
            <Link
              href="/shop"
              className="btn btn-secondary btn-lg"
              id="hero-cta-primary"
              style={{ borderColor: 'rgba(247,244,238,0.6)', color: 'var(--colour-ivory)' }}
            >
              Explore the Collection <ArrowRight size={15} strokeWidth={1.5} />
            </Link>
            <Link
              href="/personalisation"
              className="btn btn-secondary btn-lg"
              style={{
                borderColor: 'rgba(247,244,238,0.35)',
                color: 'rgba(247,244,238,0.88)',
                backgroundColor: 'rgba(20, 10, 5, 0.35)',
                backdropFilter: 'blur(4px)',
              }}
            >
              Bespoke Monogramming <ArrowRight size={15} strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        {/* Right-side vertical category nav */}
        <nav className="hero__side-nav" aria-label="Browse by journey">
          <Link href="/collections/travel-essentials" className="hero__side-nav-item">
            Travel
          </Link>
          <Link href="/collections/work-bags" className="hero__side-nav-item">
            Work
          </Link>
          <Link href="/collections/everyday-bags" className="hero__side-nav-item">
            Life
          </Link>
          <Link href="/personalisation" className="hero__side-nav-item">
            Personalise
          </Link>

          <span className="hero__side-divider" aria-hidden="true" />
          <span className="hero__side-tagline">
            One Material.<br />
            A Thousand<br />
            Journeys.
          </span>
        </nav>

        {/* Coordinates */}
        <div className="hero__coordinates" aria-hidden="true">
          <span>12.9716° N  77.5946° E  |  India</span>
        </div>
      </section>

      {/* ===== HERITAGE INFINITE MARQUEE (21ST) ===== */}
      <section className="heritage-marquee-bar" aria-label="Brand credentials ticker">
        <Marquee
          items={[
            'Full-Grain Vegetable Tanned Leather',
            'Solid Brass Hardware',
            'Hand-Stitched Integrity',
            'Complimentary Bespoke Monogramming',
            '14-Day Home Trial',
            'Lifetime Craftsmanship Guarantee',
            'Ethically Sourced in India',
            'Zero Synthetic Fillers',
          ]}
          speed={32}
        />
      </section>

      {/* ===== FEATURED PRODUCTS / THE ESSENTIALS (ROW 1, 2, 3 — 9 PRODUCTS BEFORE STORY) ===== */}
      <ScrollReveal yOffset={28}>
        <section className="essentials-section" aria-labelledby="essentials-heading-top">
          {/* Header row */}
          <div className="essentials-header">
            <div>
              <span className="essentials-label">Featured Products</span>
              <h2 className="essentials-title" id="essentials-heading-top">The Essentials</h2>
              <p className="essentials-subtitle">Objects made to stay.</p>
            </div>
            <Link href="/shop" className="btn btn-secondary btn-sm">
              View All <ArrowRight size={13} />
            </Link>
          </div>

          {/* Centered 3x3 product grid */}
          <div className="essentials-grid">
            {firstNine.map((product) => (
              <ProductGridCard
                key={product.slug}
                id={product.id}
                slug={product.slug}
                name={product.name}
                shortDescription={product.desc}
                isFeatured={product.isNew}
                isDemo={product.isDemo}
                personalisable={product.personalisable}
                primaryImage={product.primaryImage}
                variants={product.variants}
              />
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* ===== CRAFT DARK SECTION ===== */}
      <ScrollReveal yOffset={32}>
        <section className="craft-dark" aria-labelledby="craft-heading">
          {/* Left: artisan stitching video */}
          <div className="craft-dark__image-half">
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster="/images/lifestyle/lifestyle-desk.jpg"
              aria-label="Artisan hand-stitching a genuine leather bag"
            >
              <source src="/videos/leather-craft-stitch.webm" type="video/webm" />
              {/* Fallback image */}
              <Image
                src="/images/lifestyle/lifestyle-desk.jpg"
                alt="Artisan crafting leather goods by hand"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                style={{ objectFit: 'cover' }}
                quality={88}
              />
            </video>
            <div className="craft-dark__play-btn">
              <span className="craft-dark__play-icon" aria-hidden="true">
                <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
                  <path d="M0 0L10 6L0 12V0Z" />
                </svg>
              </span>
              <span>The Craft<br />In Every Stitch</span>
            </div>
          </div>

          {/* Right: content */}
          <div className="craft-dark__content">
            <span className="craft-dark__label">The Craft</span>
            <h2 className="craft-dark__title" id="craft-heading">
              More than a Bag.<br />
              A Story in Leather.
            </h2>
            <p className="craft-dark__body">
              Full-grain leather. Thoughtful design. Skilled hands. Every detail is
              crafted to age beautifully, travelling with you for years to come.
            </p>
            <Link href="/our-story" className="craft-dark__cta">
              Discover Our Craft <ArrowRight size={13} />
            </Link>

            {/* 3 detail thumbnails */}
            <div className="craft-dark__details">
              {[
                { img: '/images/products/real/unfold-laptop-bag/unfold-laptop-bag-04.png', label: 'Full-Grain\nLeather' },
                { img: '/images/products/real/optimus-transformer-bag/optimus-transformer-bag-01.png', label: 'Solid Brass\nHardware' },
                { img: '/images/products/real/shoe-compartment-duffle/shoe-compartment-duffle-06.png', label: 'Hand-Finished\nDetails' },
              ].map((d) => (
                <div key={d.label} className="craft-detail-thumb">
                  <Image
                    src={d.img}
                    alt={d.label.replace('\n', ' ')}
                    width={120}
                    height={120}
                    className="craft-detail-thumb__image"
                    style={{ objectFit: 'cover' }}
                  />
                  <span className="craft-detail-thumb__label" style={{ whiteSpace: 'pre-line' }}>{d.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ===== CURATED ARCHIVE (ROW 4, 5, 6 — 9 PRODUCTS AFTER STORY) ===== */}
      <ScrollReveal yOffset={28}>
        <section className="essentials-section" aria-labelledby="curated-heading">
          {/* Header row */}
          <div className="essentials-header">
            <div>
              <span className="essentials-label">Crafted to Last</span>
              <h2 className="essentials-title" id="curated-heading">The Collection</h2>
              <p className="essentials-subtitle">Bespoke silhouettes, designed for movement.</p>
            </div>
            <Link href="/shop" className="btn btn-secondary btn-sm">
              View All <ArrowRight size={13} />
            </Link>
          </div>

          {/* Centered 3x3 product grid */}
          <div className="essentials-grid">
            {nextNine.map((product) => (
              <ProductGridCard
                key={product.slug}
                id={product.id}
                slug={product.slug}
                name={product.name}
                shortDescription={product.desc}
                isFeatured={product.isNew}
                isDemo={product.isDemo}
                personalisable={product.personalisable}
                primaryImage={product.primaryImage}
                variants={product.variants}
              />
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* ===== 3D PERSPECTIVE TUNNEL ===== */}
      <PerspectiveTunnelHero />

      {/* ===== TRUST BAR ===== */}
      <div className="trust-bar" role="complementary" aria-label="Shopping assurances">
        <div className="trust-bar__inner">
          {TRUST_ITEMS.map((item) => (
            <div key={item.label} className="trust-item">
              <span className="trust-item__icon" aria-hidden="true">{item.icon}</span>
              <div>
                <span className="trust-item__text-label">{item.label}</span>
                <span className="trust-item__text-sub">{item.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
