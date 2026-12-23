'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  updateProfileAction,
  addAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
} from './actions'
import { MapPin, Plus, Trash2, Check, AlertCircle, Save, X } from 'lucide-react'

export interface SavedAddress {
  id: string
  full_name: string
  line1: string
  line2: string | null
  city: string
  state: string
  postal_code: string
  country: string
  phone: string | null
  is_default: boolean
}

export function AccountClient({
  initialFullName,
  initialPhone,
  initialAddresses,
}: {
  initialFullName: string
  initialPhone: string
  initialAddresses: SavedAddress[]
}) {
  const router = useRouter()

  const [fullName, setFullName] = useState(initialFullName)
  const [phone, setPhone] = useState(initialPhone)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const [addresses, setAddresses] = useState<SavedAddress[]>(initialAddresses)
  const [showAddForm, setShowAddForm] = useState(false)
  const [addrBusy, setAddrBusy] = useState(false)
  const [addrMsg, setAddrMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [newAddr, setNewAddr] = useState({
    fullName: initialFullName,
    phone: initialPhone,
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'IN',
    isDefault: initialAddresses.length === 0,
  })

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault()
    setSavingProfile(true)
    setProfileMsg(null)
    try {
      const res = await updateProfileAction({ fullName, phone })
      if (res.error) {
        setProfileMsg({ type: 'err', text: res.error })
      } else {
        setProfileMsg({ type: 'ok', text: 'Profile updated.' })
        router.refresh()
      }
    } finally {
      setSavingProfile(false)
    }
  }

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault()
    setAddrBusy(true)
    setAddrMsg(null)
    try {
      const res = await addAddressAction(newAddr)
      if (res.error) {
        setAddrMsg({ type: 'err', text: res.error })
      } else if (res.address) {
        setAddresses((prev) => [
          ...(newAddr.isDefault ? prev.map((a) => ({ ...a, is_default: false })) : prev),
          res.address as SavedAddress,
        ])
        setShowAddForm(false)
        setNewAddr({
          fullName: fullName,
          phone: phone,
          line1: '',
          line2: '',
          city: '',
          state: '',
          postalCode: '',
          country: 'IN',
          isDefault: false,
        })
        setAddrMsg({ type: 'ok', text: 'Address saved.' })
        router.refresh()
      }
    } finally {
      setAddrBusy(false)
    }
  }

  async function handleDeleteAddress(id: string) {
    setAddrBusy(true)
    setAddrMsg(null)
    try {
      const res = await deleteAddressAction(id)
      if (res.error) {
        setAddrMsg({ type: 'err', text: res.error })
      } else {
        setAddresses((prev) => prev.filter((a) => a.id !== id))
        router.refresh()
      }
    } finally {
      setAddrBusy(false)
    }
  }

  async function handleMakeDefault(id: string) {
    setAddrBusy(true)
    setAddrMsg(null)
    try {
      const res = await setDefaultAddressAction(id)
      if (!res.error) {
        setAddresses((prev) => prev.map((a) => ({ ...a, is_default: a.id === id })))
        router.refresh()
      }
    } finally {
      setAddrBusy(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: '2.5rem' }}>
      {/* Profile Details */}
      <form
        onSubmit={handleProfileSave}
        style={{ background: 'var(--colour-parchment)', border: '1px solid var(--colour-border)', padding: '1.5rem' }}
      >
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 400, marginBottom: '1rem' }}>
          Profile Details
        </h3>

        {profileMsg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '0.8125rem', color: profileMsg.type === 'ok' ? '#166534' : '#991b1b' }}>
            {profileMsg.type === 'ok' ? <Check size={14} /> : <AlertCircle size={14} />}
            <span>{profileMsg.text}</span>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="acc-name" className="form-label">Full Name</label>
            <input
              id="acc-name"
              type="text"
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              minLength={2}
            />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="acc-phone" className="form-label">Phone</label>
            <input
              id="acc-phone"
              type="tel"
              className="form-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 ..."
            />
          </div>
        </div>

        <button type="submit" disabled={savingProfile} className="btn btn-primary btn-sm">
          <Save size={13} /> {savingProfile ? 'Saving…' : 'Save Details'}
        </button>
      </form>

      {/* Saved Addresses */}
      <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={17} strokeWidth={1.5} style={{ color: 'var(--colour-cognac)' }} />
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 400 }}>
              Saved Addresses ({addresses.length})
            </h3>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowAddForm((s) => !s)}
          >
            {showAddForm ? <X size={13} /> : <Plus size={13} />}
            {showAddForm ? 'Cancel' : 'Add Address'}
          </button>
        </div>

        {addrMsg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '0.8125rem', color: addrMsg.type === 'ok' ? '#166534' : '#991b1b' }}>
            {addrMsg.type === 'ok' ? <Check size={14} /> : <AlertCircle size={14} />}
            <span>{addrMsg.text}</span>
          </div>
        )}

        {showAddForm && (
          <form
            onSubmit={handleAddAddress}
            style={{ background: 'var(--colour-parchment)', border: '1px solid var(--colour-border)', padding: '1.25rem', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.875rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Recipient Name *</label>
                <input className="form-input" value={newAddr.fullName} onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })} required />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Phone</label>
                <input className="form-input" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} />
              </div>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Address Line 1 *</label>
              <input className="form-input" value={newAddr.line1} onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })} required />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Address Line 2</label>
              <input className="form-input" value={newAddr.line2} onChange={(e) => setNewAddr({ ...newAddr, line2: e.target.value })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.875rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">City *</label>
                <input className="form-input" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} required />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">State *</label>
                <input className="form-input" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} required />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">PIN / Postal *</label>
                <input className="form-input" value={newAddr.postalCode} onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })} required />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Country *</label>
                <select className="form-input" value={newAddr.country} onChange={(e) => setNewAddr({ ...newAddr, country: e.target.value })}>
                  <option value="IN">India (IN)</option>
                  <option value="US">United States (US)</option>
                  <option value="GB">United Kingdom (GB)</option>
                  <option value="AE">UAE (AE)</option>
                  <option value="SG">Singapore (SG)</option>
                </select>
              </div>
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={newAddr.isDefault} onChange={(e) => setNewAddr({ ...newAddr, isDefault: e.target.checked })} />
              Set as default shipping address
            </label>
            <div>
              <button type="submit" disabled={addrBusy} className="btn btn-primary btn-sm">
                <Save size={13} /> {addrBusy ? 'Saving…' : 'Save Address'}
              </button>
            </div>
          </form>
        )}

        {addresses.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
            {addresses.map((addr) => (
              <div
                key={addr.id}
                style={{
                  border: '1px solid var(--colour-border)',
                  padding: '1rem',
                  backgroundColor: addr.is_default ? 'var(--colour-parchment)' : 'var(--colour-paper)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <div style={{ fontSize: '0.875rem', lineHeight: 1.55 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <strong>{addr.full_name}</strong>
                    {addr.is_default && (
                      <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0.125rem 0.4rem', backgroundColor: 'var(--colour-espresso)', color: 'var(--colour-ivory)' }}>
                        Default
                      </span>
                    )}
                  </div>
                  <p style={{ opacity: 0.8 }}>
                    {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}<br />
                    {addr.city}, {addr.state} {addr.postal_code} ({addr.country})
                  </p>
                  {addr.phone && <p style={{ fontSize: '0.75rem', opacity: 0.6 }}>{addr.phone}</p>}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  {!addr.is_default && (
                    <button type="button" className="btn btn-secondary btn-sm" disabled={addrBusy} onClick={() => handleMakeDefault(addr.id)}>
                      Set Default
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ color: '#991b1b', borderColor: '#fecaca' }}
                    disabled={addrBusy}
                    onClick={() => handleDeleteAddress(addr.id)}
                    aria-label="Delete address"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: '0.875rem', opacity: 0.6 }}>No saved addresses yet.</p>
        )}
      </div>
    </div>
  )
}
