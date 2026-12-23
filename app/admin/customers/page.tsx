import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { formatAmount } from '@/lib/currency'
import { Users, Mail } from 'lucide-react'

export const metadata = { title: 'Customers — Admin' }
export const dynamic = 'force-dynamic'

const PAID_STATUSES = new Set(['paid', 'processing', 'shipped', 'delivered'])

export default async function AdminCustomersPage() {
  await requireAdmin()
  const supabase = await createAdminClient()

  const [{ data: profiles }, { data: orders }, { data: subscribers }, inquiriesRes, auditInqRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, email, full_name, phone, role, created_at')
      .eq('role', 'customer')
      .order('created_at', { ascending: false }),
    supabase
      .from('orders')
      .select('id, user_id, status, currency, total_minor, created_at'),
    supabase
      .from('newsletter_subscribers')
      .select('id, email, consented_at, source')
      .order('consented_at', { ascending: false }),
    supabase
      .from('contact_inquiries')
      .select('id, name, email, phone, subject, message, status, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('admin_audit_logs')
      .select('id, details, created_at')
      .eq('action', 'contact_inquiry')
      .order('created_at', { ascending: false })
      .limit(50),
  ])

  const inquiries = (inquiriesRes.data && inquiriesRes.data.length > 0)
    ? inquiriesRes.data
    : (auditInqRes.data ?? []).map((row: any) => ({
        id: row.id,
        name: row.details?.name || 'Visitor',
        email: row.details?.email || '—',
        phone: row.details?.phone || null,
        subject: row.details?.subject || 'general',
        message: row.details?.message || '',
        status: 'new',
        created_at: row.created_at,
      }))

  const statsByUser = new Map<
    string,
    { orderCount: number; inrSpend: number; usdSpend: number; lastOrderAt: string | null }
  >()

  for (const ord of orders ?? []) {
    if (!ord.user_id) continue
    const prev = statsByUser.get(ord.user_id) ?? {
      orderCount: 0,
      inrSpend: 0,
      usdSpend: 0,
      lastOrderAt: null,
    }
    prev.orderCount += 1
    if (PAID_STATUSES.has(ord.status)) {
      if (ord.currency === 'USD') {
        prev.usdSpend += ord.total_minor ?? 0
      } else {
        prev.inrSpend += ord.total_minor ?? 0
      }
    }
    if (!prev.lastOrderAt || ord.created_at > prev.lastOrderAt) {
      prev.lastOrderAt = ord.created_at
    }
    statsByUser.set(ord.user_id, prev)
  }

  const customers = profiles ?? []
  const subs = subscribers ?? []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 400, color: 'var(--colour-espresso)' }}>
          Customers &amp; Subscribers
        </h1>
        <p style={{ fontSize: '0.875rem', opacity: 0.6, marginTop: '0.25rem' }}>
          Registered storefront accounts and mailing list opt-ins
        </p>
      </div>

      {/* Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.6 }}>
              Registered Customers
            </span>
            <Users size={16} strokeWidth={1.5} style={{ opacity: 0.6 }} />
          </div>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem' }}>{customers.length}</p>
        </div>

        <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.6 }}>
              Newsletter Subscribers
            </span>
            <Mail size={16} strokeWidth={1.5} style={{ opacity: 0.6 }} />
          </div>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem' }}>{subs.length}</p>
        </div>
      </div>

      {/* Customer Accounts Table */}
      <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)' }}>
        <div style={{ padding: '1.125rem 1.5rem', borderBottom: '1px solid var(--colour-border)' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', fontWeight: 400 }}>
            Registered Accounts ({customers.length})
          </h2>
        </div>

        {customers.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--colour-border)', backgroundColor: 'var(--colour-parchment)', fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.7 }}>
                  <th style={{ padding: '0.875rem 1rem' }}>Customer</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Phone</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Orders</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Paid Spend</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Joined</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => {
                  const st = statsByUser.get(c.id)
                  return (
                    <tr key={c.id} style={{ borderBottom: '1px solid var(--colour-border)' }}>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <div style={{ fontWeight: 500, color: 'var(--colour-espresso)' }}>
                          {c.full_name || 'Guest User'}
                        </div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>{c.email}</div>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', opacity: 0.75 }}>
                        {c.phone || '—'}
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        {st?.orderCount ?? 0}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: 500 }}>
                        {st && (st.inrSpend > 0 || st.usdSpend > 0) ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
                            {st.inrSpend > 0 && <span>{formatAmount(st.inrSpend, 'INR')}</span>}
                            {st.usdSpend > 0 && <span>{formatAmount(st.usdSpend, 'USD')}</span>}
                          </div>
                        ) : (
                          <span style={{ opacity: 0.5 }}>{formatAmount(0, 'INR')}</span>
                        )}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.8125rem', opacity: 0.65 }}>
                        {new Date(c.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ padding: '2rem 1.5rem', fontSize: '0.875rem', opacity: 0.6 }}>
            No customer accounts registered yet.
          </p>
        )}
      </div>

      {/* Newsletter Subscribers Table */}
      <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)' }}>
        <div style={{ padding: '1.125rem 1.5rem', borderBottom: '1px solid var(--colour-border)' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', fontWeight: 400 }}>
            Newsletter Subscribers ({subs.length})
          </h2>
        </div>

        {subs.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--colour-border)', backgroundColor: 'var(--colour-parchment)', fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.7 }}>
                  <th style={{ padding: '0.875rem 1rem' }}>Email</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Source</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Subscribed On</th>
                </tr>
              </thead>
              <tbody>
                {subs.map((s) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid var(--colour-border)' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 500 }}>{s.email}</td>
                    <td style={{ padding: '0.75rem 1rem', textTransform: 'capitalize', opacity: 0.75 }}>
                      {s.source || 'footer'}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.8125rem', opacity: 0.65 }}>
                      {new Date(s.consented_at).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ padding: '2rem 1.5rem', fontSize: '0.875rem', opacity: 0.6 }}>
            No newsletter subscribers recorded yet.
          </p>
        )}
      </div>

      {/* Contact Inquiries Table */}
      <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)' }}>
        <div style={{ padding: '1.125rem 1.5rem', borderBottom: '1px solid var(--colour-border)' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', fontWeight: 400 }}>
            Customer Inquiries ({inquiries.length})
          </h2>
        </div>

        {inquiries.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--colour-border)', backgroundColor: 'var(--colour-parchment)', fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.7 }}>
                  <th style={{ padding: '0.875rem 1rem' }}>From</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Topic</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Message</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Received</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.map((inq: any) => (
                  <tr key={inq.id} style={{ borderBottom: '1px solid var(--colour-border)' }}>
                    <td style={{ padding: '0.75rem 1rem', verticalAlign: 'top' }}>
                      <div style={{ fontWeight: 500 }}>{inq.name}</div>
                      <div style={{ fontSize: '0.75rem', opacity: 0.65 }}>{inq.email}</div>
                      {inq.phone && <div style={{ fontSize: '0.75rem', opacity: 0.55 }}>{inq.phone}</div>}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', verticalAlign: 'top', textTransform: 'capitalize' }}>
                      {String(inq.subject || '').replace(/_/g, ' ')}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', verticalAlign: 'top', maxWidth: '380px', whiteSpace: 'pre-wrap' }}>
                      {inq.message}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', verticalAlign: 'top', fontSize: '0.8125rem', opacity: 0.65, whiteSpace: 'nowrap' }}>
                      {new Date(inq.created_at).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ padding: '2rem 1.5rem', fontSize: '0.875rem', opacity: 0.6 }}>
            No contact inquiries received yet.
          </p>
        )}
      </div>
    </div>
  )
}
