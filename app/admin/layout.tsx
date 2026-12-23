import { requireAdmin } from '@/lib/auth'
import Link from 'next/link'
import { AdminSidebarNav } from './AdminSidebarNav'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireAdmin()

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--colour-ivory)' }}>
      {/* Sidebar */}
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div style={{ padding: '0 1.5rem 1.5rem', borderBottom: '1px solid rgba(247,244,238,0.08)', marginBottom: '0.5rem' }}>
          <Link
            href="/"
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.125rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--colour-ivory)',
              textDecoration: 'none',
              display: 'block',
              marginBottom: '0.25rem',
            }}
          >
            THE COBBLEROAD
          </Link>
          <span style={{ fontSize: '0.625rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--colour-cognac-light)', fontWeight: 600 }}>
            Admin · {profile.full_name || profile.email}
          </span>
        </div>

        <AdminSidebarNav />

        <div style={{ marginTop: 'auto', padding: '1rem 1.5rem', borderTop: '1px solid rgba(247,244,238,0.08)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Link href="/" style={{ fontSize: '0.75rem', color: 'rgba(247,244,238,0.55)', textDecoration: 'none', display: 'block' }}>
            ← Back to Store
          </Link>
          <form action="/api/auth/signout" method="POST">
            <button type="submit" style={{ background: 'none', border: 'none', padding: 0, fontSize: '0.75rem', color: 'rgba(247,244,238,0.4)', cursor: 'pointer' }}>
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, padding: '2rem', overflow: 'auto', minWidth: 0 }}>
        {children}
      </main>
    </div>
  )
}
