'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AlertTriangle, CheckCircle, ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { ForgotPasswordSchema } from '@/lib/validation'

type ForgotData = z.infer<typeof ForgotPasswordSchema>

export default function ForgotPasswordPage() {
  const [serverError, setServerError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotData>({
    resolver: zodResolver(ForgotPasswordSchema),
  })

  async function onSubmit(data: ForgotData) {
    setIsSubmitting(true)
    setServerError(null)
    const supabase = createClient()

    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
    })

    if (error) {
      setServerError(error.message || 'Could not send reset link. Please try again.')
      setIsSubmitting(false)
      return
    }

    setSentTo(data.email)
    setIsSubmitting(false)
  }

  if (sentTo) {
    return (
      <div style={{ minHeight: '70vh', backgroundColor: 'var(--colour-paper)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.5rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '24rem' }}>
          <CheckCircle size={40} style={{ color: 'var(--colour-olive)', margin: '0 auto 1rem' }} />
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 400, marginBottom: '0.75rem' }}>
            Reset Link Sent
          </h1>
          <p style={{ fontSize: '0.9375rem', lineHeight: 1.7, opacity: 0.75 }}>
            If an account exists for <strong>{sentTo}</strong>, we&apos;ve sent instructions to reset your password.
          </p>
          <Link href="/auth/login" className="btn btn-secondary" style={{ marginTop: '2rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <ArrowLeft size={14} /> Back to Sign In
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '70vh', backgroundColor: 'var(--colour-paper)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.5rem' }}>
      <div style={{ width: '100%', maxWidth: '24rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link href="/" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--colour-espresso)', textDecoration: 'none' }}>
            THE COBBLEROAD
          </Link>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 400, marginTop: '1.5rem', marginBottom: '0.375rem' }}>
            Reset Password
          </h1>
          <p style={{ fontSize: '0.875rem', opacity: 0.55 }}>
            Enter your account email and we&apos;ll send a recovery link.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="forgot-email" className="form-label">Email</label>
            <input
              id="forgot-email"
              type="email"
              {...register('email')}
              className="form-input"
              autoComplete="email"
              placeholder="you@example.com"
            />
            {errors.email && <p className="form-error">{errors.email.message}</p>}
          </div>

          {serverError && (
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', padding: '0.75rem', background: '#fff5f5', border: '1px solid #fcc', fontSize: '0.8125rem' }} role="alert">
              <AlertTriangle size={14} style={{ color: '#C0392B', flexShrink: 0, marginTop: '1px' }} />
              {serverError}
            </div>
          )}

          <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-full">
            {isSubmitting ? 'Sending Link…' : 'Send Reset Link'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '0.875rem', marginTop: '1.5rem', opacity: 0.65 }}>
          Remembered your password?{' '}
          <Link href="/auth/login" style={{ color: 'var(--colour-cognac)', textDecoration: 'none', fontWeight: 500 }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}
