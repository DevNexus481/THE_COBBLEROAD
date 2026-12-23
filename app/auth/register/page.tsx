'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { SignUpSchema } from '@/lib/validation'
import { AuthShell } from '@/components/auth/AuthShell'

export default function RegisterPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ full_name?: string; email?: string; password?: string }>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault()
    setServerError(null)
    setFieldErrors({})

    const parsed = SignUpSchema.safeParse({
      full_name: fullName.trim(),
      email: email.trim(),
      password,
    })

    if (!parsed.success) {
      const errs = parsed.error.flatten().fieldErrors
      setFieldErrors({
        full_name: errs.full_name?.[0],
        email: errs.email?.[0],
        password: errs.password?.[0],
      })
      return
    }

    setIsSubmitting(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: { full_name: parsed.data.full_name },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        if (error.message.includes('already registered')) {
          setServerError('An account with this email already exists. Please sign in.')
        } else {
          setServerError(error.message)
        }
        setIsSubmitting(false)
        return
      }

      setSuccess(true)
      setIsSubmitting(false)
    } catch (err: any) {
      setServerError(err?.message || 'Registration failed. Please try again.')
      setIsSubmitting(false)
    }
  }

  if (success) {
    return (
      <AuthShell
        eyebrow="Verify Email"
        title="Check Your Inbox"
        subtitle="One quick confirmation before entering your client space."
      >
        <div style={{ padding: '1.25rem', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '2px', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
          <CheckCircle size={20} style={{ color: '#166534', flexShrink: 0, marginTop: '2px' }} />
          <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: '#166534' }}>
            We&apos;ve sent a verification link to your email address. Open it to activate your account and sign in.
          </p>
        </div>
        <Link href="/auth/login" className="btn btn-primary btn-full" style={{ display: 'inline-flex', justifyContent: 'center' }}>
          Back to Sign In
        </Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Client Registry"
      title="Create Account"
      subtitle="Join to track orders, save shipping addresses, and manage bespoke requests."
    >
      <form onSubmit={handleFormSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="full_name" className="form-label">Full Name</label>
          <input
            id="full_name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="form-input"
            autoComplete="name"
            placeholder="Arjun Mehta"
          />
          {fieldErrors.full_name && <p className="form-error">{fieldErrors.full_name}</p>}
        </div>

        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="email" className="form-label">Email Address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="form-input"
            autoComplete="email"
            placeholder="you@example.com"
          />
          {fieldErrors.email && <p className="form-error">{fieldErrors.email}</p>}
        </div>

        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="password" className="form-label">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              style={{ paddingRight: '3rem' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? 'Hide' : 'Show'}
              aria-pressed={showPassword}
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                bottom: 0,
                width: '2.75rem',
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--colour-charcoal)',
                opacity: 0.7,
              }}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {fieldErrors.password && <p className="form-error">{fieldErrors.password}</p>}
        </div>

        {serverError && (
          <div
            style={{
              display: 'flex',
              gap: '0.5rem',
              alignItems: 'center',
              padding: '0.75rem 0.875rem',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              fontSize: '0.8125rem',
              borderRadius: '2px',
            }}
            role="alert"
          >
            <AlertTriangle size={15} style={{ flexShrink: 0 }} />
            <span>{serverError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary btn-full"
          id="register-submit-btn"
          style={{ marginTop: '0.25rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
        >
          {isSubmitting ? 'Creating account…' : <>Create Account <ArrowRight size={14} /></>}
        </button>
      </form>

      <p style={{ textAlign: 'center', fontSize: '0.875rem', marginTop: '1.5rem', color: 'var(--colour-charcoal)', opacity: 0.8 }}>
        Already have an account?{' '}
        <Link href="/auth/login" style={{ color: 'var(--colour-cognac)', textDecoration: 'underline', fontWeight: 500 }}>
          Sign In
        </Link>
      </p>
    </AuthShell>
  )
}
