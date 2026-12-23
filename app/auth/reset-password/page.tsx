'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertTriangle, CheckCircle, Eye, EyeOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    const supabase = createClient()
    const { error: updateErr } = await supabase.auth.updateUser({ password })

    if (updateErr) {
      setError(updateErr.message || 'Reset session expired. Request a new password reset link.')
      setIsSubmitting(false)
      return
    }

    setDone(true)
    setIsSubmitting(false)
    setTimeout(() => {
      router.push('/account')
      router.refresh()
    }, 1500)
  }

  if (done) {
    return (
      <div style={{ minHeight: '70vh', backgroundColor: 'var(--colour-paper)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.5rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '24rem' }}>
          <CheckCircle size={40} style={{ color: 'var(--colour-olive)', margin: '0 auto 1rem' }} />
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 400, marginBottom: '0.75rem' }}>
            Password Updated
          </h1>
          <p style={{ fontSize: '0.9375rem', opacity: 0.7 }}>
            Your password has been changed. Redirecting to your account…
          </p>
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
            Choose New Password
          </h1>
          <p style={{ fontSize: '0.875rem', opacity: 0.55 }}>Minimum 8 characters.</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="new-pw" className="form-label">New Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="new-pw"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                style={{ paddingRight: '2.75rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide' : 'Show'}
                style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', opacity: 0.5 }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="confirm-pw" className="form-label">Confirm Password</label>
            <input
              id="confirm-pw"
              type={showPassword ? 'text' : 'password'}
              className="form-input"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              minLength={8}
            />
          </div>

          {error && (
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', padding: '0.75rem', background: '#fff5f5', border: '1px solid #fcc', fontSize: '0.8125rem' }} role="alert">
              <AlertTriangle size={14} style={{ color: '#C0392B', flexShrink: 0, marginTop: '1px' }} />
              {error}
            </div>
          )}

          <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-full">
            {isSubmitting ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  )
}
