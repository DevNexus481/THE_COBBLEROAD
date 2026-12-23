'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { SignUpSchema } from '@/lib/validation'
import { AuthShell } from '@/components/auth/AuthShell'

type SignUpData = z.infer<typeof SignUpSchema>

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<SignUpData>({
    resolver: zodResolver(SignUpSchema),
  })

  async function onSubmit(data: SignUpData) {
    setIsSubmitting(true)
    setServerError(null)
    const supabase = createClient()

    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.full_name },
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
      <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="full_name" className="form-label">Full Name</label>
          <input id="full_name" {...register('full_name')} className="form-input" autoComplete="name" placeholder="Arjun Mehta" />
          {errors.full_name && <p className="form-error">{errors.full_name.message}</p>}
        </div>

        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="email" className="form-label">Email Address</label>
          <input id="email" type="email" {...register('email')} className="form-input" autoComplete="email" placeholder="you@example.com" />
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>

        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="password" className="form-label">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
              className="form-input"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              style={{ paddingRight: '2.75rem' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? 'Hide' : 'Show'}
              style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', opacity: 0.55 }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="form-error">{errors.password.message}</p>}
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
