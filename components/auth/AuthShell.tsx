import Image from 'next/image'
import Link from 'next/link'
import { ShieldCheck, Truck, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'

interface AuthShellProps {
  eyebrow: string
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthShell({ eyebrow, title, subtitle, children }: AuthShellProps) {
  return (
    <section
      style={{
        minHeight: 'calc(100vh - 5.5rem)',
        backgroundColor: 'var(--colour-paper)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2.25rem 1.25rem',
      }}
    >
      <div className="auth-card-frame">
        {/* Editorial Left Panel */}
        <div className="auth-card-visual" aria-hidden="true">
          <Image
            src="/images/lifestyle/lifestyle-desk.jpg"
            alt="THE COBBLEROAD handcrafted leather craftsmanship"
            fill
            priority
            sizes="(max-width: 900px) 0px, 460px"
            style={{ objectFit: 'cover', objectPosition: 'center' }}
          />
          <div className="auth-card-visual__overlay" />

          <div className="auth-card-visual__content">
            <span
              style={{
                fontSize: '0.625rem',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'var(--colour-cognac-light)',
                fontWeight: 600,
              }}
            >
              Leather Since Ages
            </span>

            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.875rem',
                fontWeight: 400,
                lineHeight: 1.2,
                color: '#F7F4EE',
                marginTop: '0.75rem',
                marginBottom: '1rem',
              }}
            >
              Carried with quiet intention.
            </h2>

            <p
              style={{
                fontSize: '0.875rem',
                lineHeight: 1.65,
                color: 'rgba(247, 244, 238, 0.78)',
                marginBottom: '2rem',
              }}
            >
              Manage bespoke orders, track atelier dispatch, and keep your saved delivery addresses ready for effortless checkout.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', fontSize: '0.8125rem', color: 'rgba(247, 244, 238, 0.88)' }}>
                <Sparkles size={15} style={{ color: 'var(--colour-cognac-light)', flexShrink: 0 }} />
                <span>Complimentary gold, silver &amp; blind monogramming</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', fontSize: '0.8125rem', color: 'rgba(247, 244, 238, 0.88)' }}>
                <Truck size={15} style={{ color: 'var(--colour-cognac-light)', flexShrink: 0 }} />
                <span>Free express delivery across India over ₹2,999</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', fontSize: '0.8125rem', color: 'rgba(247, 244, 238, 0.88)' }}>
                <ShieldCheck size={15} style={{ color: 'var(--colour-cognac-light)', flexShrink: 0 }} />
                <span>Lifetime craftsmanship guarantee on every piece</span>
              </div>
            </div>
          </div>
        </div>

        {/* Form Right Panel */}
        <div className="auth-card-body">
          <div style={{ marginBottom: '2rem' }}>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.6875rem',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: 'var(--colour-cognac)',
                fontWeight: 600,
                marginBottom: '0.5rem',
              }}
            >
              {eyebrow}
            </span>
            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(1.625rem, 3vw, 2rem)',
                fontWeight: 400,
                color: 'var(--colour-espresso)',
                lineHeight: 1.2,
                marginBottom: '0.5rem',
              }}
            >
              {title}
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--colour-charcoal)', opacity: 0.72, lineHeight: 1.55 }}>
              {subtitle}
            </p>
          </div>

          {children}

          <div
            style={{
              marginTop: '2rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--colour-border-light)',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Link
              href="/shop"
              style={{
                fontSize: '0.75rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--colour-charcoal)',
                opacity: 0.6,
                textDecoration: 'none',
              }}
            >
              &larr; Continue Browsing Store
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
