'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Package, ShoppingBag, Users, Settings, BarChart3, Tag } from 'lucide-react'

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', exact: true, icon: <LayoutDashboard size={16} strokeWidth={1.5} /> },
  { href: '/admin/products', label: 'Products', exact: false, icon: <Package size={16} strokeWidth={1.5} /> },
  { href: '/admin/collections', label: 'Collections', exact: false, icon: <Tag size={16} strokeWidth={1.5} /> },
  { href: '/admin/orders', label: 'Orders', exact: false, icon: <ShoppingBag size={16} strokeWidth={1.5} /> },
  { href: '/admin/customers', label: 'Customers', exact: false, icon: <Users size={16} strokeWidth={1.5} /> },
  { href: '/admin/analytics', label: 'Analytics', exact: false, icon: <BarChart3 size={16} strokeWidth={1.5} /> },
  { href: '/admin/settings', label: 'Settings', exact: false, icon: <Settings size={16} strokeWidth={1.5} /> },
]

export function AdminSidebarNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="Admin menu">
      {NAV_ITEMS.map((item) => {
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname?.startsWith(`${item.href}/`)

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`admin-sidebar-link ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
