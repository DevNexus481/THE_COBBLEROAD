'use client'

import { useState } from 'react'
import { Check, Loader2, Truck } from 'lucide-react'
import { updateOrderFulfillmentAction } from './actions'

const STATUS_OPTIONS = [
  { value: 'payment_pending', label: 'Awaiting Payment' },
  { value: 'paid', label: 'Paid' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'failed', label: 'Failed' },
]

export function OrderDetailClient({
  orderId,
  initialStatus,
  initialTrackingNumber,
  initialNotes,
}: {
  orderId: string
  initialStatus: string
  initialTrackingNumber: string
  initialNotes: string
}) {
  const [status, setStatus] = useState(initialStatus)
  const [trackingNumber, setTrackingNumber] = useState(initialTrackingNumber)
  const [notes, setNotes] = useState(initialNotes)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    setMessage(null)

    const res = await updateOrderFulfillmentAction({
      orderId,
      status,
      trackingNumber,
      notes,
    })

    setIsSaving(false)
    if (res.error) {
      setMessage({ type: 'error', text: res.error })
    } else {
      setMessage({ type: 'success', text: 'Order fulfillment updated successfully.' })
    }
  }

  return (
    <form
      onSubmit={handleSave}
      style={{
        background: 'var(--colour-paper)',
        border: '1px solid var(--colour-border)',
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.125rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--colour-border)', paddingBottom: '0.75rem' }}>
        <Truck size={16} style={{ color: 'var(--colour-cognac)' }} />
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', fontWeight: 400, margin: 0 }}>
          Fulfillment &amp; Status
        </h2>
      </div>

      <div>
        <label htmlFor="order-status" className="form-label" style={{ fontSize: '0.75rem' }}>
          Order Status
        </label>
        <select
          id="order-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="form-input"
          style={{ fontSize: '0.875rem' }}
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="order-tracking" className="form-label" style={{ fontSize: '0.75rem' }}>
          Tracking / AWB Number
        </label>
        <input
          id="order-tracking"
          type="text"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
          placeholder="e.g. DLH-9823741234"
          className="form-input"
          style={{ fontSize: '0.875rem' }}
        />
      </div>

      <div>
        <label htmlFor="order-notes" className="form-label" style={{ fontSize: '0.75rem' }}>
          Internal Workshop Notes
        </label>
        <textarea
          id="order-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Monogram die notes, courier remarks, or customer requests..."
          className="form-input"
          style={{ fontSize: '0.875rem', resize: 'vertical' }}
        />
      </div>

      {message && (
        <div
          style={{
            padding: '0.625rem 0.875rem',
            fontSize: '0.8125rem',
            backgroundColor: message.type === 'success' ? '#d1fae5' : '#fee2e2',
            color: message.type === 'success' ? '#065f46' : '#991b1b',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          {message.type === 'success' && <Check size={14} />}
          <span>{message.text}</span>
        </div>
      )}

      <button type="submit" disabled={isSaving} className="btn btn-primary btn-full">
        {isSaving ? <Loader2 size={14} className="animate-spin" /> : 'Save Fulfillment Updates'}
      </button>
    </form>
  )
}
