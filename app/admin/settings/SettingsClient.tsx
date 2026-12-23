'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateSiteSettingsAction } from './actions'
import { Save, Check, AlertCircle } from 'lucide-react'

interface SiteSettingsData {
  id: string | null
  announcement_text: string
  announcement_enabled: boolean
  contact_email: string
  whatsapp_number: string
  instagram_url: string
  facebook_url: string
  updated_at: string | null
}

export function SettingsClient({ initial }: { initial: SiteSettingsData }) {
  const router = useRouter()
  const [announcementText, setAnnouncementText] = useState(initial.announcement_text)
  const [announcementEnabled, setAnnouncementEnabled] = useState(initial.announcement_enabled)
  const [contactEmail, setContactEmail] = useState(initial.contact_email)
  const [whatsappNumber, setWhatsappNumber] = useState(initial.whatsapp_number)
  const [instagramUrl, setInstagramUrl] = useState(initial.instagram_url)
  const [facebookUrl, setFacebookUrl] = useState(initial.facebook_url)

  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setNotice(null)
    try {
      const res = await updateSiteSettingsAction({
        id: initial.id,
        announcementText,
        announcementEnabled,
        contactEmail,
        whatsappNumber,
        instagramUrl,
        facebookUrl,
      })
      if (res.error) {
        setNotice({ type: 'err', text: res.error })
      } else {
        setNotice({ type: 'ok', text: 'Store settings saved.' })
        router.refresh()
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background: 'var(--colour-paper)',
        border: '1px solid var(--colour-border)',
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 400 }}>
          Storefront Configuration
        </h2>
        {initial.updated_at && (
          <span style={{ fontSize: '0.75rem', opacity: 0.55 }}>
            Last updated: {new Date(initial.updated_at).toLocaleString('en-IN')}
          </span>
        )}
      </div>

      {notice && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            padding: '0.75rem 1rem',
            fontSize: '0.875rem',
            backgroundColor: notice.type === 'ok' ? '#f0fdf4' : '#fef2f2',
            border: `1px solid ${notice.type === 'ok' ? '#bbf7d0' : '#fecaca'}`,
            color: notice.type === 'ok' ? '#166534' : '#991b1b',
          }}
        >
          {notice.type === 'ok' ? <Check size={16} /> : <AlertCircle size={16} />}
          <span>{notice.text}</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', padding: '1rem', background: 'var(--colour-parchment)', border: '1px solid var(--colour-border)' }}>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.625rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500 }}>
          <input
            type="checkbox"
            checked={announcementEnabled}
            onChange={(e) => setAnnouncementEnabled(e.target.checked)}
            style={{ width: '1rem', height: '1rem', accentColor: 'var(--colour-cognac)' }}
          />
          Show Announcement Bar on Storefront
        </label>
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label" htmlFor="set-ann">Announcement Message</label>
          <input
            id="set-ann"
            type="text"
            className="form-input"
            value={announcementText}
            onChange={(e) => setAnnouncementText(e.target.value)}
            placeholder="Complimentary Foil Monogramming • Handcrafted Full-Grain Leather"
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label" htmlFor="set-email">Support Contact Email</label>
          <input
            id="set-email"
            type="email"
            className="form-input"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="support@thecobbleroad.com"
          />
        </div>

        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label" htmlFor="set-wa">WhatsApp Support Number</label>
          <input
            id="set-wa"
            type="text"
            className="form-input"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="+91 9654572424"
          />
        </div>

        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label" htmlFor="set-ig">Instagram URL</label>
          <input
            id="set-ig"
            type="url"
            className="form-input"
            value={instagramUrl}
            onChange={(e) => setInstagramUrl(e.target.value)}
            placeholder="https://instagram.com/thecobbleroad"
          />
        </div>

        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label" htmlFor="set-fb">Facebook URL</label>
          <input
            id="set-fb"
            type="url"
            className="form-input"
            value={facebookUrl}
            onChange={(e) => setFacebookUrl(e.target.value)}
            placeholder="https://facebook.com/thecobbleroad"
          />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={15} />
          {saving ? 'Saving…' : 'Save Store Settings'}
        </button>
      </div>
    </form>
  )
}
