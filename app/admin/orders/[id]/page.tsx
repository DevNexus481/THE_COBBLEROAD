import { notFound } from 'next/navigation'
import Link from 'next/link'
import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { formatAmount } from '@/lib/currency'
import { ArrowLeft, MapPin, Package, CreditCard, User } from 'lucide-react'
import { OrderDetailClient } from './OrderDetailClient'

interface AdminOrderDetailProps {
  params: Promise<{ id: string }>
}

export const metadata = { title: 'Order Detail — Admin' }

export default async function AdminOrderDetailPage({ params }: AdminOrderDetailProps) {
  await requireAdmin()
  const { id } = await params
  const supabase = await createAdminClient()

  const { data: order, error } = await supabase
    .from('orders')
    .select(`
      id, order_number, status, currency,
      subtotal_minor, shipping_minor, tax_minor, discount_minor, total_minor,
      shipping_address, tracking_number, notes, guest_email, created_at, updated_at,
      profiles (full_name, email, phone),
      order_items (
        id, product_id, variant_id, product_name_snapshot,
        variant_sku_snapshot, variant_colour_snapshot,
        unit_price_minor, currency, quantity, personalisation, subtotal_minor
      ),
      payments (
        id, razorpay_order_id, razorpay_payment_id, status, amount_minor, currency, failure_reason, created_at
      )
    `)
    .eq('id', id)
    .single()

  if (error || !order) {
    notFound()
  }

  const profile = (order as any).profiles
  const shipping = (order.shipping_address || {}) as Record<string, any>
  const items = ((order as any).order_items || []) as any[]
  const payments = ((order as any).payments || []) as any[]

  return (
    <div>
      <Link
        href="/admin/orders"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', opacity: 0.65, textDecoration: 'none', marginBottom: '1rem' }}
      >
        <ArrowLeft size={14} /> Back to Orders
      </Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <span className="section-label">Order Fulfillment</span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontWeight: 400, margin: 0 }}>
            {order.order_number}
          </h1>
          <p style={{ fontSize: '0.8125rem', opacity: 0.55, marginTop: '0.25rem' }}>
            Placed on {new Date(order.created_at).toLocaleString('en-IN')}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.5, display: 'block' }}>
            Total
          </span>
          <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem' }}>
            {formatAmount(order.total_minor, order.currency as any)}
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(280px, 1fr)', gap: '1.75rem', alignItems: 'start' }}>
        {/* Left Column: Line Items + Payments */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Items */}
          <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)' }}>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--colour-border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Package size={15} style={{ color: 'var(--colour-cognac)' }} />
              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Order Items ({items.length})</span>
            </div>
            <div>
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    padding: '1rem 1.25rem',
                    borderBottom: idx < items.length - 1 ? '1px solid var(--colour-border-light)' : 'none',
                  }}
                >
                  <div>
                    <p style={{ fontWeight: 500, fontSize: '0.9375rem', marginBottom: '0.25rem' }}>
                      {item.product_name_snapshot}
                    </p>
                    <p style={{ fontSize: '0.75rem', opacity: 0.6 }}>
                      {item.variant_colour_snapshot || 'Standard'} &bull; SKU: {item.variant_sku_snapshot || '—'} &bull; Qty: {item.quantity}
                    </p>
                    {item.personalisation?.text && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--colour-cognac)', marginTop: '0.25rem', fontWeight: 500 }}>
                        ✦ Monogram: &ldquo;{item.personalisation.text}&rdquo; ({item.personalisation.style || 'blind'})
                      </p>
                    )}
                  </div>
                  <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <p style={{ fontWeight: 500 }}>{formatAmount(item.subtotal_minor, item.currency)}</p>
                    <p style={{ fontSize: '0.75rem', opacity: 0.5 }}>{formatAmount(item.unit_price_minor, item.currency)} each</p>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--colour-border)', backgroundColor: 'var(--colour-parchment)', display: 'flex', flexDirection: 'column', gap: '0.375rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ opacity: 0.7 }}>Subtotal</span>
                <span>{formatAmount(order.subtotal_minor, order.currency as any)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ opacity: 0.7 }}>Shipping</span>
                <span>{order.shipping_minor === 0 ? 'Complimentary' : formatAmount(order.shipping_minor, order.currency as any)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, paddingTop: '0.375rem', borderTop: '1px solid var(--colour-border)' }}>
                <span>Total</span>
                <span>{formatAmount(order.total_minor, order.currency as any)}</span>
              </div>
            </div>
          </div>

          {/* Payment Transactions */}
          <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)' }}>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--colour-border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CreditCard size={15} style={{ color: 'var(--colour-cognac)' }} />
              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Payment Records</span>
            </div>
            <div style={{ padding: '1rem 1.25rem' }}>
              {payments.length === 0 ? (
                <p style={{ fontSize: '0.8125rem', opacity: 0.55 }}>No Razorpay payment transaction recorded yet.</p>
              ) : (
                payments.map((pay) => (
                  <div key={pay.id} style={{ fontSize: '0.8125rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', marginBottom: '0.75rem' }}>
                    <div><strong>Status:</strong> {pay.status.toUpperCase()} ({formatAmount(pay.amount_minor, pay.currency)})</div>
                    <div><strong>Razorpay Order ID:</strong> {pay.razorpay_order_id}</div>
                    <div><strong>Razorpay Payment ID:</strong> {pay.razorpay_payment_id || '—'}</div>
                    {pay.failure_reason && <div style={{ color: '#b91c1c' }}><strong>Failure:</strong> {pay.failure_reason}</div>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Customer, Shipping & Fulfillment Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <OrderDetailClient
            orderId={order.id}
            initialStatus={order.status}
            initialTrackingNumber={order.tracking_number || ''}
            initialNotes={order.notes || ''}
          />

          <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <User size={15} style={{ color: 'var(--colour-cognac)' }} />
              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Customer</span>
            </div>
            <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>{profile?.full_name || shipping.full_name || 'Guest Checkout'}</p>
            <p style={{ fontSize: '0.8125rem', opacity: 0.7 }}>{profile?.email || order.guest_email || '—'}</p>
            {(profile?.phone || shipping.phone) && (
              <p style={{ fontSize: '0.8125rem', opacity: 0.7, marginTop: '0.25rem' }}>{profile?.phone || shipping.phone}</p>
            )}
          </div>

          <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <MapPin size={15} style={{ color: 'var(--colour-cognac)' }} />
              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Shipping Address</span>
            </div>
            <p style={{ fontSize: '0.8125rem', lineHeight: 1.6, opacity: 0.85 }}>
              {shipping.full_name}<br />
              {shipping.line1}{shipping.line2 ? `, ${shipping.line2}` : ''}<br />
              {shipping.city}, {shipping.state} {shipping.postal_code}<br />
              {shipping.country}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
