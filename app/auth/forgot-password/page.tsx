'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, CheckCircle, ArrowLeft, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { ForgotPasswordSchema } from '@/lib/validation'
import { AuthShell } from '@/components/auth/AuthShell'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFieldError(null)
    setServerError(null)

    const parsed = ForgotPasswordSchema.safeParse({ email: email.trim() })
    if (!parsed.success) {
      setFieldError(parsed.error.flatten().fieldErrors.email?.[0] || 'Valid email required')
      return
    }

    setIsSubmitting(true)
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
    })

    if (error) {
      setServerError(error.message || 'Could not send reset link. Please try again.')
      setIsSubmitting(false)
      return
    }

    setSentTo(parsed.data.email)
    setIsSubmitting(false)
  }

  if (sentTo) {
    return (
      <AuthShell
        eyebrow="Password Recovery"
        title="Reset Link Sent"
        subtitle="Check your inbox to choose a new password."
      >
        <div style={{ padding: '1.25rem', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '2px', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
          <CheckCircle size={20} style={{ color: '#166534', flexShrink: 0, marginTop: '2px' }} />
          <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: '#166534' }}>
            If an account exists for <strong>{sentTo}</strong>, instructions to reset your password have been dispatched.
          </p>
        </div>
        <Link href="/auth/login" className="btn btn-secondary btn-full" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
          <ArrowLeft size={14} /> Back to Sign In
        </Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Password Recovery"
      title="Reset Password"
      subtitle="Enter your registered email address and we will send a secure recovery link."
    >
      <form onSubmit={handleFormSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="forgot-email" className="form-label">Email Address</label>
          <input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="form-input"
            autoComplete="email"
            placeholder="you@example.com"
          />
          {fieldError && <p className="form-error">{fieldError}</p>}
        </div>

        {serverError && (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.75rem 0.875rem', background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: '0.8125rem', borderRadius: '2px' }} role="alert">
            <AlertTriangle size={15} style={{ flexShrink: 0 }} />
            <span>{serverError}</span>
          </div>
        )}

        <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-full" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          {isSubmitting ? 'Sending Link…' : <>Send Reset Link <ArrowRight size={14} /></>}
        </button>
      </form>

      <p style={{ textAlign: 'center', fontSize: '0.875rem', marginTop: '1.5rem', color: 'var(--colour-charcoal)', opacity: 0.8 }}>
        Remembered your password?{' '}
        <Link href="/auth/login" style={{ color: 'var(--colour-cognac)', textDecoration: 'underline', fontWeight: 500 }}>
          Sign In
        </Link>
      </p>
    </AuthShell>
  )
}
