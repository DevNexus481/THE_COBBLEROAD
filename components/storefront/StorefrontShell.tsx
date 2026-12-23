'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { Navigation } from './Navigation'
import { Footer } from './Footer'
import { CartDrawer } from './CartDrawer'
import { AdminToolbar } from './AdminToolbar'
import type { PublicSiteSettings } from '@/lib/site-settings'

export function StorefrontShell({
  children,
  siteSettings,
}: {
  children: ReactNode
  siteSettings?: PublicSiteSettings
}) {
  const pathname = usePathname()
  const isAdminRoute = pathname?.startsWith('/admin')

  if (isAdminRoute) {
    return <main id="main-content">{children}</main>
  }

  return (
    <>
      <Navigation siteSettings={siteSettings} />
      <main id="main-content">{children}</main>
      <Footer siteSettings={siteSettings} />
      <CartDrawer />
      <AdminToolbar />
    </>
  )
}
