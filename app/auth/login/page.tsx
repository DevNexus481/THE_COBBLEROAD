'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, AlertTriangle, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { SignInSchema } from '@/lib/validation'
import { AuthShell } from '@/components/auth/AuthShell'

type SignInData = z.infer<typeof SignInSchema>

export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<SignInData>({
    resolver: zodResolver(SignInSchema),
  })

  async function onSubmit(data: SignInData) {
    setIsSubmitting(true)
    setServerError(null)
    const supabase = createClient()

    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (error) {
      setServerError('Invalid email or password. Please try again.')
      setIsSubmitting(false)
      return
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('cbr:admin-login'))
    }

    router.push('/account')
    router.refresh()
  }

  return (
    <AuthShell
      eyebrow="Client Access"
      title="Welcome Back"
      subtitle="Sign in to track your orders, saved addresses, and bespoke leather pieces."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="email" className="form-label">Email Address</label>
          <input
            id="email"
            type="email"
            {...register('email')}
            className="form-input"
            autoComplete="email"
            placeholder="you@example.com"
          />
          {errors.email && <p className="form-error">{errors.email.message}</p>}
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
              {...register('password')}
              className="form-input"
              autoComplete="current-password"
              placeholder="Enter your password"
              style={{ paddingRight: '2.75rem' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--colour-charcoal)',
                opacity: 0.55,
              }}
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
