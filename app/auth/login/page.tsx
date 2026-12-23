'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, AlertTriangle, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { SignInSchema } from '@/lib/validation'
import { AuthShell } from '@/components/auth/AuthShell'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault()
    setServerError(null)
    setFieldErrors({})

    const parsed = SignInSchema.safeParse({
      email: email.trim(),
      password,
    })

    if (!parsed.success) {
      const errs = parsed.error.flatten().fieldErrors
      setFieldErrors({
        email: errs.email?.[0],
        password: errs.password?.[0],
      })
      return
    }

    setIsSubmitting(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      })

      if (error) {
        setServerError(error.message || 'Invalid email or password. Please try again.')
        setIsSubmitting(false)
        return
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('cbr:admin-login'))
      }

      router.push('/account')
      router.refresh()
    } catch (err: any) {
      setServerError(err?.message || 'Unable to reach authentication service. Please try again.')
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Client Access"
      title="Welcome Back"
      subtitle="Sign in to track your orders, saved addresses, and bespoke leather pieces."
    >
      <form onSubmit={handleFormSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <label htmlFor="password" className="form-label" style={{ margin: 0 }}>Password</label>
            <Link
              href="/auth/forgot-password"
              style={{
                fontSize: '0.75rem',
                color: 'var(--colour-cognac)',
                textDecoration: 'none',
                fontWeight: 500,
              }}
            >
              Forgot password?
            </Link>
          </div>
          <div style={{ position: 'relative' }}>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              autoComplete="current-password"
              placeholder="Enter your password"
              style={{ paddingRight: '3rem' }}
            />
            <button
              type="button"
              id="toggle-password-btn"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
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
          id="login-submit-btn"
          style={{ marginTop: '0.25rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
        >
          {isSubmitting ? 'Signing in…' : <>Sign In <ArrowRight size={14} /></>}
        </button>
      </form>

      <p style={{ textAlign: 'center', fontSize: '0.875rem', marginTop: '1.5rem', color: 'var(--colour-charcoal)', opacity: 0.8 }}>
        New to THE COBBLEROAD?{' '}
        <Link href="/auth/register" style={{ color: 'var(--colour-cognac)', textDecoration: 'underline', fontWeight: 500 }}>
          Create an account
        </Link>
      </p>
    </AuthShell>
  )
}
