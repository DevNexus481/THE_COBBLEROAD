'use client'

import { useState } from 'react'
import { CheckCircle2, Send, AlertCircle } from 'lucide-react'

export function ContactClient() {
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'product_consultation',
    message: '',
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not send your message. Please verify your details.')
      } else {
        setSubmitted(true)
      }
    } catch {
      setError('Network error while sending inquiry. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
        <div style={{ width: '3.5rem', height: '3.5rem', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', backgroundColor: 'rgba(74, 94, 66, 0.15)', color: 'var(--colour-olive)' }}>
          <CheckCircle2 size={32} />
        </div>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 400, marginBottom: '0.75rem' }}>Message Received</h3>
        <p style={{ fontSize: '0.9375rem', lineHeight: 1.7, color: 'var(--colour-charcoal)', opacity: 0.85, marginBottom: '2rem' }}>
          Thank you for reaching out to THE COBBLEROAD. An artisan client specialist will review your inquiry and reply to <strong>{formData.email}</strong> within four business hours.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false)
            setFormData({ name: '', email: '', phone: '', subject: 'product_consultation', message: '' })
          }}
          className="btn btn-secondary"
        >
          Send Another Inquiry
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 400, marginBottom: '0.25rem' }}>Send a Message</h3>
      <p style={{ fontSize: '0.8125rem', opacity: 0.7, marginBottom: '0.5rem' }}>
        Please fill in the details below and we will connect with you promptly.
      </p>

      {error && (
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.75rem 1rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: '0.8125rem' }} role="alert">
          <AlertCircle size={15} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="contact-name" style={{ display: 'block', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.375rem' }}>
          Full Name <span style={{ color: '#b91c1c' }}>*</span>
        </label>
        <input
          id="contact-name"
          type="text"
          required
          minLength={2}
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="input-field"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
        <div>
          <label htmlFor="contact-email" style={{ display: 'block', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.375rem' }}>
            Email Address <span style={{ color: '#b91c1c' }}>*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label htmlFor="contact-phone" style={{ display: 'block', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.375rem' }}>
            Phone (Optional)
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="input-field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" style={{ display: 'block', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.375rem' }}>
          Inquiry Topic
        </label>
        <select
          id="contact-subject"
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          className="input-field"
          style={{ backgroundColor: 'white' }}
        >
          <option value="product_consultation">Product Consultation &amp; Sizing</option>
          <option value="order_status">Existing Order &amp; Shipping Inquiry</option>
          <option value="custom_monogramming">Custom Monogramming / Personalisation</option>
          <option value="corporate_gifting">Corporate / Bespoke Bulk Commissions</option>
          <option value="care_repairs">Leather Care, Buffing &amp; Restoration</option>
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" style={{ display: 'block', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.375rem' }}>
          Your Message <span style={{ color: '#b91c1c' }}>*</span>
        </label>
        <textarea
          id="contact-message"
          required
          minLength={10}
          rows={4}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className="input-field"
          style={{ resize: 'vertical' }}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn btn-primary"
        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', width: '100%', marginTop: '0.5rem' }}
      >
        {isSubmitting ? 'Sending Dispatch...' : <>Send Message <Send size={15} /></>}
      </button>
    </form>
  )
}
