'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  createCollectionAction,
  updateCollectionAction,
  deleteCollectionAction,
} from './actions'
import { Plus, Save, Trash2, UploadCloud, Check, AlertCircle, ExternalLink, Edit2, X } from 'lucide-react'

export interface AdminCollectionRow {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  sort_order: number
  productCount: number
}

export function CollectionsClient({
  collections: initialCollections,
}: {
  collections: AdminCollectionRow[]
}) {
  const router = useRouter()
  const [collections, setCollections] = useState(initialCollections)
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  // New collection form state
  const [showNewForm, setShowNewForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newSlug, setNewSlug] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newImage, setNewImage] = useState('')
  const [newSort, setNewSort] = useState('10')
  const [uploadingNew, setUploadingNew] = useState(false)

  // Inline editing row state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editSlug, setEditSlug] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [editImage, setEditImage] = useState('')
  const [editSort, setEditSort] = useState('0')
  const [uploadingEdit, setUploadingEdit] = useState(false)

  async function uploadImageFile(file: File): Promise<string | null> {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('folder', 'collections')
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const json = await res.json()
    if (!res.ok || !json.url) {
      throw new Error(json.error || 'Upload failed')
    }
    return json.url as string
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setNotice(null)
    setBusyId('new')
    try {
      const res = await createCollectionAction({
        name: newName,
        slug: newSlug,
        description: newDesc,
        imageUrl: newImage,
        sortOrder: parseInt(newSort, 10) || 0,
      })
      if (res.error) {
        setNotice({ type: 'err', text: res.error })
      } else if (res.collection) {
        setCollections((prev) => [
          ...prev,
          { ...res.collection, productCount: 0 },
        ].sort((a, b) => a.sort_order - b.sort_order))
        setNewName('')
        setNewSlug('')
        setNewDesc('')
        setNewImage('')
        setNewSort('10')
        setShowNewForm(false)
        setNotice({ type: 'ok', text: `Created collection "${res.collection.name}".` })
        router.refresh()
      }
    } finally {
      setBusyId(null)
    }
  }

  function startEdit(row: AdminCollectionRow) {
    setEditingId(row.id)
    setEditName(row.name)
    setEditSlug(row.slug)
    setEditDesc(row.description || '')
    setEditImage(row.image_url || '')
    setEditSort(String(row.sort_order ?? 0))
    setNotice(null)
  }

  async function handleSaveEdit(id: string) {
    setNotice(null)
    setBusyId(id)
    try {
      const sortNum = parseInt(editSort, 10) || 0
      const res = await updateCollectionAction(id, {
        name: editName,
        slug: editSlug,
        description: editDesc,
        imageUrl: editImage,
        sortOrder: sortNum,
      })
      if (res.error) {
        setNotice({ type: 'err', text: res.error })
      } else {
        setCollections((prev) =>
          prev
            .map((c) =>
              c.id === id
                ? {
                    ...c,
                    name: editName.trim(),
                    slug: editSlug.trim() || c.slug,
                    description: editDesc.trim() || null,
                    image_url: editImage.trim() || null,
                    sort_order: sortNum,
                  }
                : c
            )
            .sort((a, b) => a.sort_order - b.sort_order)
        )
        setEditingId(null)
        setNotice({ type: 'ok', text: 'Collection updated.' })
        router.refresh()
      }
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(row: AdminCollectionRow) {
    const ok = window.confirm(
      `Delete collection "${row.name}"? Products inside it will NOT be deleted—only unlinked from this collection.`
    )
    if (!ok) return

    setNotice(null)
    setBusyId(row.id)
    try {
      const res = await deleteCollectionAction(row.id, row.slug)
      if (res.error) {
        setNotice({ type: 'err', text: res.error })
      } else {
        setCollections((prev) => prev.filter((c) => c.id !== row.id))
        setNotice({ type: 'ok', text: `Deleted "${row.name}".` })
        router.refresh()
      }
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 400, color: 'var(--colour-espresso)' }}>
            Collections ({collections.length})
          </h1>
          <p style={{ fontSize: '0.875rem', opacity: 0.6, marginTop: '0.25rem' }}>
            Manage storefront categories and editorial collections. Sort order 1–4 appear as primary collection pillars.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setShowNewForm((s) => !s)}
        >
          {showNewForm ? <X size={15} /> : <Plus size={15} />}
          {showNewForm ? 'Cancel' : 'New Collection'}
        </button>
      </div>

      {notice && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            padding: '0.875rem 1rem',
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

      {showNewForm && (
        <form
          onSubmit={handleCreate}
          style={{
            background: 'var(--colour-paper)',
            border: '1px solid var(--colour-border)',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 400 }}>
            Create Collection
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Name *</label>
              <input
                type="text"
                className="form-input"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Heritage Weekenders"
                required
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">URL Slug (auto if blank)</label>
              <input
                type="text"
                className="form-input"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="heritage-weekenders"
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Sort Order</label>
              <input
                type="number"
                className="form-input"
                value={newSort}
                onChange={(e) => setNewSort(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Description</label>
            <textarea
              className="form-input"
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Concise editorial summary for the collection page…"
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ margin: 0, flex: '1 1 280px' }}>
              <label className="form-label">Cover Image URL</label>
              <input
                type="text"
                className="form-input"
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                placeholder="https://... or upload on the right"
              />
            </div>
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
              <UploadCloud size={15} />
              {uploadingNew ? 'Uploading…' : 'Upload Cover'}
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setUploadingNew(true)
                  try {
                    const url = await uploadImageFile(file)
                    if (url) setNewImage(url)
                  } catch (err: any) {
                    setNotice({ type: 'err', text: err?.message || 'Upload failed' })
                  } finally {
                    setUploadingNew(false)
                  }
                }}
              />
            </label>
            <button type="submit" className="btn btn-primary btn-sm" disabled={busyId === 'new'}>
              <Save size={15} />
              {busyId === 'new' ? 'Saving…' : 'Create Collection'}
            </button>
          </div>
        </form>
      )}

      <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--colour-border)', backgroundColor: 'var(--colour-parchment)', fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.7 }}>
              <th style={{ padding: '0.875rem 1rem' }}>Collection</th>
              <th style={{ padding: '0.875rem 1rem' }}>Slug</th>
              <th style={{ padding: '0.875rem 1rem' }}>Products</th>
              <th style={{ padding: '0.875rem 1rem' }}>Sort</th>
              <th style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {collections.map((col) => {
              const isEditing = editingId === col.id
              return (
                <tr key={col.id} style={{ borderBottom: '1px solid var(--colour-border)' }}>
                  <td style={{ padding: '0.875rem 1rem', verticalAlign: 'top' }}>
                    {isEditing ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '240px' }}>
                        <input
                          type="text"
                          className="form-input"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Name"
                        />
                        <textarea
                          className="form-input"
                          rows={2}
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          placeholder="Description"
                        />
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <input
                            type="text"
                            className="form-input"
                            value={editImage}
                            onChange={(e) => setEditImage(e.target.value)}
                            placeholder="Image URL"
                          />
                          <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                            {uploadingEdit ? '…' : 'Upload'}
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={async (e) => {
                                const file = e.target.files?.[0]
                                if (!file) return
                                setUploadingEdit(true)
                                try {
                                  const url = await uploadImageFile(file)
                                  if (url) setEditImage(url)
                                } catch (err: any) {
                                  setNotice({ type: 'err', text: err?.message || 'Upload failed' })
                                } finally {
                                  setUploadingEdit(false)
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <div
                          style={{
                            width: '2.75rem',
                            height: '2.75rem',
                            backgroundColor: 'var(--colour-parchment)',
                            border: '1px solid var(--colour-border)',
                            overflow: 'hidden',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {col.image_url ? (
                            <img src={col.image_url} alt={col.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <span style={{ fontSize: '0.625rem', opacity: 0.45 }}>None</span>
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500, color: 'var(--colour-espresso)' }}>{col.name}</div>
                          {col.description && (
                            <div style={{ fontSize: '0.75rem', opacity: 0.6, maxWidth: '340px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {col.description}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '0.875rem 1rem', verticalAlign: 'top', fontFamily: 'monospace', fontSize: '0.8125rem' }}>
                    {isEditing ? (
                      <input
                        type="text"
                        className="form-input"
                        value={editSlug}
                        onChange={(e) => setEditSlug(e.target.value)}
                      />
                    ) : (
                      col.slug
                    )}
                  </td>
                  <td style={{ padding: '0.875rem 1rem', verticalAlign: 'top' }}>
                    {col.productCount} {col.productCount === 1 ? 'piece' : 'pieces'}
                  </td>
                  <td style={{ padding: '0.875rem 1rem', verticalAlign: 'top' }}>
                    {isEditing ? (
                      <input
                        type="number"
                        className="form-input"
                        style={{ width: '5rem' }}
                        value={editSort}
                        onChange={(e) => setEditSort(e.target.value)}
                      />
                    ) : (
                      col.sort_order
                    )}
                  </td>
                  <td style={{ padding: '0.875rem 1rem', verticalAlign: 'top', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={busyId === col.id}
                            onClick={() => handleSaveEdit(col.id)}
                          >
                            <Save size={14} /> Save
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => startEdit(col)}
                          >
                            <Edit2 size={13} /> Edit
                          </button>
                          <Link
                            href={`/collections/${col.slug}`}
                            target="_blank"
                            className="btn btn-secondary btn-sm"
                            title="Open storefront collection"
                          >
                            <ExternalLink size={13} />
                          </Link>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ color: '#991b1b', borderColor: '#fecaca' }}
                            disabled={busyId === col.id}
                            onClick={() => handleDelete(col)}
                            title="Delete collection"
                          >
                            <Trash2 size={13} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
            {collections.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: '2.5rem', textAlign: 'center', opacity: 0.6 }}>
                  No collections found in Supabase. Click &ldquo;New Collection&rdquo; above to create one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
