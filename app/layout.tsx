import type { Metadata, Viewport } from 'next'
import './globals.css'
import { CartProvider } from '@/components/storefront/CartProvider'
import { StorefrontShell } from '@/components/storefront/StorefrontShell'
import { getSiteSettings } from '@/lib/site-settings'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: {
    default: 'THE COBBLEROAD — Premium Genuine Leather Bags & Accessories',
    template: '%s | THE COBBLEROAD',
  },
  description:
    'THE COBBLEROAD crafts premium genuine leather bags and accessories. Discover briefcases, totes, backpacks, wallets, and small leather goods built to last.',
  keywords: ['leather bags', 'genuine leather', 'premium bags', 'leather accessories', 'briefcase', 'leather tote', 'India'],
  authors: [{ name: 'THE COBBLEROAD' }],
  creator: 'THE COBBLEROAD',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'THE COBBLEROAD',
    title: 'THE COBBLEROAD — Premium Genuine Leather Bags & Accessories',
    description:
      'Premium genuine leather bags, briefcases, totes, and accessories. Discover THE COBBLEROAD collection.',
    images: [
      {
        url: '/images/hero/hero-briefcase.jpg',
        width: 1400,
        height: 788,
        alt: 'THE COBBLEROAD — Premium Leather Bags',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'THE COBBLEROAD — Premium Leather Bags & Accessories',
    description: 'Genuine leather bags and accessories crafted for the considered few.',
    images: ['/images/hero/hero-briefcase.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
}

export const viewport: Viewport = {
  themeColor: '#F7F4EE',
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const siteSettings = await getSiteSettings()

  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;450;500;600&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <CartProvider>
          <StorefrontShell siteSettings={siteSettings}>{children}</StorefrontShell>
        </CartProvider>
      </body>
    </html>
  )
}
