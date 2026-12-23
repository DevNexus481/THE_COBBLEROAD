import Link from 'next/link'
import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { formatAmount } from '@/lib/currency'
import { TrendingUp, ShoppingBag, AlertTriangle, Award } from 'lucide-react'

export const metadata = { title: 'Analytics — Admin' }
export const dynamic = 'force-dynamic'

const PAID_STATUSES = new Set(['paid', 'processing', 'shipped', 'delivered'])

export default async function AdminAnalyticsPage() {
  await requireAdmin()
  const supabase = await createAdminClient()

  const [{ data: orders }, { data: orderItems }, { data: lowStock }] = await Promise.all([
    supabase
      .from('orders')
      .select('id, status, currency, total_minor, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('order_items')
      .select('order_id, product_id, product_name_snapshot, quantity, subtotal_minor'),
    supabase
      .from('product_variants')
      .select('id, product_id, sku, colour, stock_quantity, products(id, name, slug)')
      .lte('stock_quantity', 5)
      .order('stock_quantity', { ascending: true }),
  ])

  const allOrders = orders ?? []
  const paidOrderIds = new Set<string>()
  let inrRevenue = 0
  let usdRevenue = 0
  let inrPaidCount = 0

  const statusCounts = new Map<string, number>()

  for (const o of allOrders) {
    statusCounts.set(o.status, (statusCounts.get(o.status) ?? 0) + 1)
    if (PAID_STATUSES.has(o.status)) {
      paidOrderIds.add(o.id)
      if (o.currency === 'USD') {
        usdRevenue += o.total_minor ?? 0
      } else {
        inrRevenue += o.total_minor ?? 0
        inrPaidCount += 1
      }
    }
  }

  const aovInr = inrPaidCount > 0 ? Math.round(inrRevenue / inrPaidCount) : 0

  // Top products by units sold from paid/fulfilled orders
  const productSales = new Map<
    string,
    { productId: string; name: string; units: number; revenueMinor: number }
  >()
  for (const item of orderItems ?? []) {
    if (!paidOrderIds.has(item.order_id)) continue
    const displayName = item.product_name_snapshot || 'Untitled Piece'
    const key = item.product_id || displayName
    const prev = productSales.get(key) ?? {
      productId: item.product_id,
      name: displayName,
      units: 0,
      revenueMinor: 0,
    }
    prev.units += item.quantity ?? 0
    prev.revenueMinor += item.subtotal_minor ?? 0
    productSales.set(key, prev)
  }

  const topProducts = Array.from(productSales.values())
    .sort((a, b) => b.units - a.units)
    .slice(0, 10)

  const lowStockRows = (lowStock ?? []).map((v: any) => ({
    variantId: v.id,
    productId: v.product_id,
    productName: v.products?.name || 'Untitled',
    sku: v.sku,
    colour: v.colour,
    stock: v.stock_quantity ?? 0,
  }))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 400, color: 'var(--colour-espresso)' }}>
          Store Analytics &amp; Inventory Health
        </h1>
        <p style={{ fontSize: '0.875rem', opacity: 0.6, marginTop: '0.25rem' }}>
          Real-time revenue metrics, order pipeline breakdown, and low-stock alerts
        </p>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem' }}>
        <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.6 }}>INR Revenue</span>
            <TrendingUp size={16} strokeWidth={1.5} style={{ opacity: 0.6 }} />
          </div>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem' }}>{formatAmount(inrRevenue, 'INR')}</p>
          <p style={{ fontSize: '0.75rem', opacity: 0.55, marginTop: '0.25rem' }}>{inrPaidCount} paid orders</p>
        </div>

        <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.6 }}>USD Revenue</span>
            <TrendingUp size={16} strokeWidth={1.5} style={{ opacity: 0.6 }} />
          </div>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem' }}>{formatAmount(usdRevenue, 'USD')}</p>
          <p style={{ fontSize: '0.75rem', opacity: 0.55, marginTop: '0.25rem' }}>International orders</p>
        </div>

        <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.6 }}>Avg Order Value</span>
            <ShoppingBag size={16} strokeWidth={1.5} style={{ opacity: 0.6 }} />
          </div>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem' }}>{formatAmount(aovInr, 'INR')}</p>
          <p style={{ fontSize: '0.75rem', opacity: 0.55, marginTop: '0.25rem' }}>Across paid INR orders</p>
        </div>

        <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.6 }}>Low Stock Variants</span>
            <AlertTriangle size={16} strokeWidth={1.5} style={{ color: lowStockRows.length > 0 ? '#b45309' : undefined, opacity: lowStockRows.length > 0 ? 1 : 0.6 }} />
          </div>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem' }}>{lowStockRows.length}</p>
          <p style={{ fontSize: '0.75rem', opacity: 0.55, marginTop: '0.25rem' }}>Variants with &le; 5 units</p>
        </div>
      </div>

      {/* Order Status Breakdown + Top Products */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.5rem' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', fontWeight: 400, marginBottom: '1rem' }}>
            Orders by Status ({allOrders.length})
          </h2>
          {allOrders.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {Array.from(statusCounts.entries()).map(([st, cnt]) => (
                <div key={st} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--colour-border)', fontSize: '0.875rem' }}>
                  <span style={{ textTransform: 'capitalize' }}>{st.replace('_', ' ')}</span>
                  <span style={{ fontWeight: 600 }}>{cnt}</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '0.875rem', opacity: 0.6 }}>No orders placed yet.</p>
          )}
        </div>

        <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Award size={17} strokeWidth={1.5} style={{ color: 'var(--colour-cognac)' }} />
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', fontWeight: 400 }}>
              Top Selling Pieces
            </h2>
          </div>
          {topProducts.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {topProducts.map((tp) => (
                <div key={tp.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--colour-border)', fontSize: '0.875rem' }}>
                  <span>{tp.name}</span>
                  <span style={{ fontWeight: 600 }}>{tp.units} sold</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '0.875rem', opacity: 0.6 }}>No paid order items yet.</p>
          )}
        </div>
      </div>

      {/* Low Stock Table */}
      <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)' }}>
        <div style={{ padding: '1.125rem 1.5rem', borderBottom: '1px solid var(--colour-border)' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', fontWeight: 400 }}>
            Low Stock Alert (&le; 5 Units Remaining)
          </h2>
        </div>

        {lowStockRows.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--colour-border)', backgroundColor: 'var(--colour-parchment)', fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.7 }}>
                  <th style={{ padding: '0.875rem 1rem' }}>Product</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Variant / Shade</th>
                  <th style={{ padding: '0.875rem 1rem' }}>SKU</th>
                  <th style={{ padding: '0.875rem 1rem' }}>Remaining</th>
                  <th style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {lowStockRows.map((row) => (
                  <tr key={row.variantId} style={{ borderBottom: '1px solid var(--colour-border)' }}>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 500 }}>{row.productName}</td>
                    <td style={{ padding: '0.875rem 1rem' }}>{row.colour}</td>
                    <td style={{ padding: '0.875rem 1rem', fontFamily: 'monospace', fontSize: '0.8125rem' }}>{row.sku}</td>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 600, color: row.stock === 0 ? '#991b1b' : '#b45309' }}>
                      {row.stock} units
                    </td>
                    <td style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>
                      <Link href={`/admin/products/${row.productId}`} className="btn btn-secondary btn-sm">
                        Restock
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ padding: '2rem 1.5rem', fontSize: '0.875rem', opacity: 0.6 }}>
            All active variants have more than 5 units in stock.
          </p>
        )}
      </div>
    </div>
  )
}
