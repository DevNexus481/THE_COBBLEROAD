'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle, CheckCircle, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { AuthShell } from '@/components/auth/AuthShell'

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
      <AuthShell
        eyebrow="Password Recovery"
        title="Password Updated"
        subtitle="Your account password has been changed."
      >
        <div style={{ padding: '1.25rem', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '2px', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <CheckCircle size={20} style={{ color: '#166534', flexShrink: 0 }} />
          <p style={{ fontSize: '0.875rem', color: '#166534' }}>
            Redirecting you to your account…
          </p>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Password Recovery"
      title="Choose New Password"
      subtitle="Enter a new password of at least 8 characters for your account."
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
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
                opacity: 0.7,
              }}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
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
            placeholder="Re-enter password"
          />
        </div>

        {error && (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.75rem 0.875rem', background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: '0.8125rem', borderRadius: '2px' }} role="alert">
            <AlertTriangle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-full" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          {isSubmitting ? 'Updating…' : <>Update Password <ArrowRight size={14} /></>}
        </button>
      </form>
    </AuthShell>
  )
}
