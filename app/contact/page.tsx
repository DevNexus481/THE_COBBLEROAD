import type { Metadata } from 'next'
import { Mail, Phone, MapPin, Clock, MessageSquare } from 'lucide-react'
import { getSiteSettings } from '@/lib/site-settings'
import { ContactClient } from './ContactClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Contact Us — THE COBBLEROAD',
  description: 'Reach THE COBBLEROAD atelier for leather consultations, order support, custom monogramming, or bespoke commissions.',
}

export default async function ContactPage() {
  const settings = await getSiteSettings()
  const contactEmail = settings.contactEmail || 'info@thecobbleroad.com'
  const whatsappDisplay = settings.whatsappNumber || '+91 96545 72424'
  const whatsappDigits = whatsappDisplay.replace(/[^0-9]/g, '') || '919654572424'

  return (
    <div style={{ backgroundColor: 'var(--colour-paper)', color: 'var(--colour-espresso)' }}>
      {/* Header */}
      <section style={{ backgroundColor: 'var(--colour-parchment)', borderBottom: '1px solid var(--colour-border)', padding: '5rem 0 3.5rem' }}>
        <div className="container-site" style={{ maxWidth: '44rem', textAlign: 'center' }}>
          <span className="section-label" style={{ marginBottom: '1rem', display: 'inline-block' }}>Client Services</span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem, 4vw, 3.25rem)', fontWeight: 400, lineHeight: 1.2, marginBottom: '1.25rem' }}>
            Contact the Atelier
          </h1>
          <p style={{ fontSize: '1.0625rem', lineHeight: 1.8, color: 'var(--colour-charcoal)', opacity: 0.85 }}>
            Our team is at your disposal for leather consultation, order assistance, custom monogramming inquiries, or bespoke corporate commissions.
          </p>
        </div>
      </section>

      {/* Main Grid */}
      <section className="container-site section-padding" style={{ maxWidth: '64rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '4rem', alignItems: 'start' }}>
          {/* Left Column: Direct Contact & Locations */}
          <div>
            <span className="section-label" style={{ marginBottom: '0.75rem', display: 'inline-block' }}>Direct Inquiries</span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 400, marginBottom: '2rem' }}>
              We Are Here to Assist You
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', marginBottom: '3rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: '2.5rem', height: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--colour-parchment)', borderRadius: '50%', color: 'var(--colour-cognac)', flexShrink: 0 }}>
                  <Mail size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Electronic Mail</h4>
                  <p style={{ fontSize: '0.9375rem', color: 'var(--colour-charcoal)', opacity: 0.85, marginBottom: '0.25rem' }}>
                    General &amp; Orders: <a href={`mailto:${contactEmail}`} style={{ textDecoration: 'underline' }}>{contactEmail}</a>
                  </p>
                  <p style={{ fontSize: '0.9375rem', color: 'var(--colour-charcoal)', opacity: 0.85, marginBottom: '0.25rem' }}>
                    Export &amp; Inquiries: <a href="mailto:thecobbleroadexport@gmail.com" style={{ textDecoration: 'underline' }}>thecobbleroadexport@gmail.com</a>
                  </p>
                  <p style={{ fontSize: '0.8125rem', opacity: 0.6 }}>Typically answered within 4 business hours.</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: '2.5rem', height: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--colour-parchment)', borderRadius: '50%', color: 'var(--colour-cognac)', flexShrink: 0 }}>
                  <Phone size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Direct Line &amp; WhatsApp</h4>
                  <p style={{ fontSize: '0.9375rem', color: 'var(--colour-charcoal)', opacity: 0.85, marginBottom: '0.25rem' }}>
                    <a href={`tel:+${whatsappDigits}`} style={{ textDecoration: 'none', color: 'inherit' }}>{whatsappDisplay}</a>
                  </p>
                  <a
                    href={`https://wa.me/${whatsappDigits}?text=Hello%20THE%20COBBLEROAD,%20I%20have%20an%20inquiry%20regarding%20your%20leathercraft.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.875rem', fontSize: '0.75rem', marginTop: '0.5rem' }}
                  >
                    <MessageSquare size={14} /> Message on WhatsApp
                  </a>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: '2.5rem', height: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--colour-parchment)', borderRadius: '50%', color: 'var(--colour-cognac)', flexShrink: 0 }}>
                  <Clock size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Atelier Hours</h4>
                  <p style={{ fontSize: '0.9375rem', color: 'var(--colour-charcoal)', opacity: 0.85 }}>Monday to Saturday</p>
                  <p style={{ fontSize: '0.8125rem', opacity: 0.6 }}>10:00 AM – 7:00 PM IST</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: '2.5rem', height: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--colour-parchment)', borderRadius: '50%', color: 'var(--colour-cognac)', flexShrink: 0 }}>
                  <MapPin size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Studio &amp; Workshop</h4>
                  <p style={{ fontSize: '0.9375rem', color: 'var(--colour-charcoal)', opacity: 0.85 }}>THE COBBLEROAD, Promenade Building, Golden-I Techzone 4, Greater Noida, UP 201306</p>
                  <p style={{ fontSize: '0.8125rem', opacity: 0.6 }}>Flagship showroom appointments available upon request.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Form */}
          <div style={{ backgroundColor: 'var(--colour-parchment)', padding: '2.5rem 2rem', borderRadius: '2px', border: '1px solid var(--colour-border)' }}>
            <ContactClient />
          </div>
        </div>
      </section>
    </div>
  )
}
