'use client'

import React, { useState, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowLeft,
  Check,
  Loader2,
  Plus,
  Trash2,
  Sparkles,
  Eye,
  Camera,
  Palette,
  FileText,
  Save,
} from 'lucide-react'
import {
  updateProductDetailsAction,
  upsertVariantAction,
  deleteVariantAction,
  assignVariantImageAction,
  addProductImageAction,
  deleteProductImageAction,
  updateImageStatusAction,
} from './actions'
import { LiveInitialsPreview } from '@/components/storefront/LiveInitialsPreview'
import type { PersonalisationPlacement } from '@/types'

interface VariantItem {
  id: string
  colour: string | null
  colour_hex: string | null
  sku: string | null
  stock_quantity: number
  personalisation_enabled: boolean
  is_active: boolean
  prices: Array<{ currency: string; amount_minor: number }>
}

interface ImageItem {
  id: string
  url: string
  alt: string | null
  variant_id: string | null
  is_primary: boolean
  status: string
  sort_order: number
}

interface CollectionOption {
  id: string
  name: string
  slug: string
}

interface ProductEditorProps {
  product: {
    id: string
    slug: string
    name: string
    short_description: string | null
    description: string | null
    status: 'draft' | 'published' | 'archived'
    is_featured: boolean
    material_description?: string | null
    dimensions_cm?: string | null
    weight_grams?: number | null
    personalisation: any
  }
  variants: VariantItem[]
  images: ImageItem[]
  allCollections: CollectionOption[]
  selectedCollectionIds: string[]
}

export function ProductEditorClient({
  product,
  variants: initialVariants,
  images: initialImages,
  allCollections,
  selectedCollectionIds: initialCollectionIds,
}: ProductEditorProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'variants' | 'images' | 'personalisation'>('details')
  const [variants, setVariants] = useState<VariantItem[]>(initialVariants)
  const [images, setImages] = useState<ImageItem[]>(initialImages)
  const [toast, setToast] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Core Details State
  const [name, setName] = useState(product.name)
  const [shortDescription, setShortDescription] = useState(product.short_description || '')
  const [description, setDescription] = useState(product.description || '')
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>(product.status)
  const [isFeatured, setIsFeatured] = useState(product.is_featured)
  const [materialDescription, setMaterialDescription] = useState(product.material_description || '')
  const [dimensionsCm, setDimensionsCm] = useState(product.dimensions_cm || '')
  const [weightGrams, setWeightGrams] = useState(product.weight_grams ? String(product.weight_grams) : '')
  const [collectionIds, setCollectionIds] = useState<string[]>(initialCollectionIds)

  // Personalisation State
  const initialPlacement = product.personalisation?.placement || {
    x_percent: 50,
    y_percent: 68,
    scale: 1.0,
    rotation_deg: 0,
    max_width_percent: 55,
  }
  const [personalisationEnabled, setPersonalisationEnabled] = useState(Boolean(product.personalisation?.enabled))
  const [maxChars, setMaxChars] = useState(product.personalisation?.max_chars || 3)
  const [styles, setStyles] = useState<string[]>(product.personalisation?.styles || ['blind', 'gold', 'silver'])
  const [placement, setPlacement] = useState<PersonalisationPlacement>(initialPlacement)
  const [previewInitials, setPreviewInitials] = useState('AKR')
  const [previewFinish, setPreviewFinish] = useState<'blind' | 'gold' | 'silver'>('blind')

  // Inline Variant Edit State
  const [editingVariantId, setEditingVariantId] = useState<string | null>(null)
  const [editVariantForm, setEditVariantForm] = useState<{
    colour: string
    colourHex: string
    sku: string
    priceInr: string
    priceUsd: string
    stock: string
    personalisationEnabled: boolean
    isActive: boolean
  } | null>(null)

  // New Variant Form State
  const [showAddVariant, setShowAddVariant] = useState(false)
  const [newColour, setNewColour] = useState('')
  const [newHex, setNewHex] = useState('#9A633F')
  const [newSku, setNewSku] = useState('')
  const [newPrice, setNewPrice] = useState('12999')
  const [newPriceUsd, setNewPriceUsd] = useState('')
  const [newStock, setNewStock] = useState('15')
  const [newPersonalisationEnabled] = useState(true)

  // Image Upload / URL Add State
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [newImageUrl, setNewImageUrl] = useState('')
  const [newImagePrimary, setNewImagePrimary] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)

  function showNotification(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 3500)
  }

  async function handleSaveDetails(e?: React.FormEvent) {
    if (e) e.preventDefault()
    setIsSaving(true)
    const res = await updateProductDetailsAction({
      productId: product.id,
      name,
      shortDescription,
      description,
      status,
      isFeatured,
      materialDescription,
      dimensionsCm,
      weightGrams: weightGrams ? Number(weightGrams) : null,
      collectionIds,
      personalisationEnabled,
      personalisationMaxChars: maxChars,
      personalisationStyles: styles,
      placement,
    })
    setIsSaving(false)
    if (res?.success) {
      showNotification('✓ Product details & settings saved!')
    } else {
      showNotification(`Failed: ${res?.error || 'Unknown error'}`)
    }
  }

  function startEditVariant(v: VariantItem) {
    const inr = v.prices.find((p) => p.currency === 'INR')?.amount_minor ?? 0
    const usd = v.prices.find((p) => p.currency === 'USD')?.amount_minor ?? 0
    setEditingVariantId(v.id)
    setEditVariantForm({
      colour: v.colour || '',
      colourHex: v.colour_hex || '#9A633F',
      sku: v.sku || '',
      priceInr: String(Math.round(inr / 100)),
      priceUsd: usd > 0 ? String(Math.round(usd / 100)) : '',
      stock: String(v.stock_quantity),
      personalisationEnabled: v.personalisation_enabled,
      isActive: v.is_active,
    })
  }

  async function handleSaveVariantEdit(variantId: string) {
    if (!editVariantForm) return
    setIsSaving(true)
    const priceInrNum = Number(editVariantForm.priceInr) || 0
    const priceUsdNum = editVariantForm.priceUsd ? Number(editVariantForm.priceUsd) : 0

    const res = await upsertVariantAction({
      variantId,
      productId: product.id,
      colour: editVariantForm.colour,
      colourHex: editVariantForm.colourHex,
      sku: editVariantForm.sku,
      stockQuantity: Number(editVariantForm.stock) || 0,
      priceInr: priceInrNum,
      priceUsd: priceUsdNum,
      personalisationEnabled: editVariantForm.personalisationEnabled,
      isActive: editVariantForm.isActive,
    })
    setIsSaving(false)

    if (res?.success) {
      setVariants((prev) =>
        prev.map((v) =>
          v.id === variantId
            ? {
                ...v,
                colour: editVariantForm.colour,
                colour_hex: editVariantForm.colourHex,
                sku: editVariantForm.sku,
                stock_quantity: Number(editVariantForm.stock) || 0,
                personalisation_enabled: editVariantForm.personalisationEnabled,
                is_active: editVariantForm.isActive,
                prices: [
                  { currency: 'INR', amount_minor: Math.round(priceInrNum * 100) },
                  ...(priceUsdNum > 0 ? [{ currency: 'USD', amount_minor: Math.round(priceUsdNum * 100) }] : []),
                ],
              }
            : v
        )
      )
      setEditingVariantId(null)
      setEditVariantForm(null)
      showNotification('✓ Variant price & stock updated!')
    } else {
      showNotification(`Failed: ${res?.error || 'Could not update variant'}`)
    }
  }

  async function handleAddVariant(e: React.FormEvent) {
    e.preventDefault()
    if (!newColour.trim()) return

    setIsSaving(true)
    const cleanSku = newSku.trim() || `CBR-${product.slug.slice(0, 4).toUpperCase()}-${newColour.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-3)}`
    const priceInrNum = Number(newPrice) || 0
    const priceUsdNum = newPriceUsd ? Number(newPriceUsd) : 0

    const res = await upsertVariantAction({
      productId: product.id,
      colour: newColour.trim(),
      colourHex: newHex.trim(),
      sku: cleanSku,
      priceInr: priceInrNum,
      priceUsd: priceUsdNum,
      stockQuantity: Number(newStock) || 0,
      personalisationEnabled: newPersonalisationEnabled,
      isActive: true,
    })
    setIsSaving(false)

    if (res?.success && res.variantId) {
      setVariants((prev) => [
        ...prev,
        {
          id: res.variantId!,
          colour: newColour.trim(),
          colour_hex: newHex.trim(),
          sku: cleanSku,
          stock_quantity: Number(newStock) || 0,
          personalisation_enabled: newPersonalisationEnabled,
          is_active: true,
          prices: [
            { currency: 'INR', amount_minor: Math.round(priceInrNum * 100) },
            ...(priceUsdNum > 0 ? [{ currency: 'USD', amount_minor: Math.round(priceUsdNum * 100) }] : []),
          ],
        },
      ])
      setShowAddVariant(false)
      setNewColour('')
      setNewSku('')
      showNotification(`✓ Variant "${newColour}" added!`)
    } else {
      showNotification(`Failed: ${res?.error || 'Could not add variant'}`)
    }
  }

  async function handleDeleteVariant(variantId: string, colourName: string | null) {
    if (!confirm(`Delete the "${colourName || 'this'}" variant?`)) return
    setIsSaving(true)
    const res = await deleteVariantAction(variantId, product.id)
    setIsSaving(false)

    if (res?.success) {
      setVariants((prev) => prev.filter((v) => v.id !== variantId))
      showNotification('✓ Variant deleted.')
    } else {
      showNotification(`Failed: ${res?.error || 'Could not delete variant'}`)
    }
  }

  async function handleAssignImage(imageId: string, variantId: string | null, isPrimary: boolean) {
    setIsSaving(true)
    const res = await assignVariantImageAction(imageId, variantId, isPrimary, product.id)
    setIsSaving(false)

    if (res?.success) {
      setImages((prev) =>
        prev.map((img) => {
          if (img.id === imageId) {
            return { ...img, variant_id: variantId, is_primary: isPrimary }
          }
          return isPrimary ? { ...img, is_primary: false } : img
        })
      )
      showNotification('✓ Image updated.')
    } else {
      showNotification(`Failed: ${res?.error || 'Update error'}`)
    }
  }

  async function handleUploadFileToProduct(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploadingImage(true)

    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', `products/${product.slug}`)
      const upRes = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const upJson = await upRes.json()
      if (!upRes.ok || !upJson.url) {
        throw new Error(upJson.error || 'Upload failed')
      }

      const dbRes = await addProductImageAction({
        productId: product.id,
        url: upJson.url,
        alt: `${name} gallery view`,
        isPrimary: images.length === 0 || newImagePrimary,
      })
      if (dbRes.error || !dbRes.image) {
        throw new Error(dbRes.error || 'Database insert failed')
      }

      setImages((prev) => {
        const cleaned = dbRes.image!.is_primary ? prev.map((x) => ({ ...x, is_primary: false })) : prev
        return [...cleaned, dbRes.image!]
      })
      showNotification('✓ Photo uploaded and added to gallery!')
    } catch (err: any) {
      showNotification(`Upload failed: ${err.message}`)
    } finally {
      setIsUploadingImage(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function handleAddImageByUrl(e: React.FormEvent) {
    e.preventDefault()
    if (!newImageUrl.trim()) return
    setIsSaving(true)
    const res = await addProductImageAction({
      productId: product.id,
      url: newImageUrl.trim(),
      alt: `${name} gallery view`,
      isPrimary: images.length === 0 || newImagePrimary,
    })
    setIsSaving(false)

    if (res.success && res.image) {
      setImages((prev) => {
        const cleaned = res.image!.is_primary ? prev.map((x) => ({ ...x, is_primary: false })) : prev
        return [...cleaned, res.image!]
      })
      setNewImageUrl('')
      setNewImagePrimary(false)
      showNotification('✓ Image added to gallery!')
    } else {
      showNotification(`Failed: ${res.error}`)
    }
  }

  async function handleDeleteImage(imageId: string) {
    if (!confirm('Remove this image from the product?')) return
    setIsSaving(true)
    const res = await deleteProductImageAction(imageId, product.id)
    setIsSaving(false)
    if (res.success) {
      setImages((prev) => prev.filter((img) => img.id !== imageId))
      showNotification('✓ Image removed.')
    } else {
      showNotification(`Failed: ${res.error}`)
    }
  }

  const primaryImage = images.find((img) => img.is_primary) || images[0]

  return (
    <div style={{ paddingBottom: '4rem' }}>
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            backgroundColor: 'var(--colour-espresso)',
            color: 'var(--colour-ivory)',
            padding: '0.875rem 1.5rem',
            borderRadius: '2px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            zIndex: 1000,
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <Check size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Header */}
      <div style={{ marginBottom: '2rem' }}>
        <Link
          href="/admin/products"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.375rem',
            fontSize: '0.8125rem',
            color: 'var(--colour-charcoal)',
            opacity: 0.7,
            marginBottom: '0.75rem',
          }}
        >
          <ArrowLeft size={14} /> Back to Products
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--colour-cognac)', fontWeight: 600 }}>
              Product Editor &bull; /products/{product.slug}
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontWeight: 400, color: 'var(--colour-espresso)', margin: '0.25rem 0 0' }}>
              {name}
            </h1>
          </div>

          <Link href={`/products/${product.slug}`} target="_blank" className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <Eye size={14} /> View Storefront Page
          </Link>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderBottom: '1px solid var(--colour-border)', marginBottom: '2rem' }}>
        {[
          { id: 'details', label: 'Details & Collections', icon: <FileText size={15} /> },
          { id: 'variants', label: `Variants & Pricing (${variants.length})`, icon: <Palette size={15} /> },
          { id: 'images', label: `Images & Gallery (${images.length})`, icon: <Camera size={15} /> },
          { id: 'personalisation', label: 'Monogram Calibration', icon: <Sparkles size={15} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: '0.75rem 1rem',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid var(--colour-espresso)' : '2px solid transparent',
              color: activeTab === tab.id ? 'var(--colour-espresso)' : 'var(--colour-charcoal)',
              fontWeight: activeTab === tab.id ? 600 : 400,
              cursor: 'pointer',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 0: DETAILS & COLLECTIONS */}
      {activeTab === 'details' && (
        <form onSubmit={handleSaveDetails} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)', gap: '1.75rem', alignItems: 'start' }}>
          <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
            <div>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Product Title</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="form-input" />
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Short Description (Grid / SEO)</label>
              <input type="text" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} className="form-input" />
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Full Description</label>
              <textarea rows={5} value={description} onChange={(e) => setDescription(e.target.value)} className="form-input" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Material Description</label>
                <input type="text" value={materialDescription} onChange={(e) => setMaterialDescription(e.target.value)} className="form-input" />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Dimensions (cm)</label>
                <input type="text" value={dimensionsCm} onChange={(e) => setDimensionsCm(e.target.value)} placeholder="e.g. 40 × 30 × 10 cm" className="form-input" />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Weight (grams)</label>
                <input type="number" value={weightGrams} onChange={(e) => setWeightGrams(e.target.value)} placeholder="e.g. 1250" className="form-input" />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Visibility Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="form-input">
                  <option value="published">Published (Live on Store)</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                <span>Featured on Homepage</span>
              </label>

              <button type="submit" disabled={isSaving} className="btn btn-primary btn-full" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                {isSaving ? <Loader2 size={14} className="animate-spin" /> : <><Save size={14} /> Save Details</>}
              </button>
            </div>

            <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '0.75rem' }}>Assigned Collections &amp; Categories</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '18rem', overflowY: 'auto' }}>
                {allCollections.map((c) => (
                  <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={collectionIds.includes(c.id)}
                      onChange={(e) => {
                        if (e.target.checked) setCollectionIds([...collectionIds, c.id])
                        else setCollectionIds(collectionIds.filter((id) => id !== c.id))
                      }}
                    />
                    <span>{c.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB 1: VARIANTS & INLINE PRICING/STOCK */}
      {activeTab === 'variants' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 400, margin: 0 }}>
                Variants, Pricing &amp; Stock
              </h2>
              <p style={{ fontSize: '0.8125rem', opacity: 0.65, marginTop: '0.25rem', margin: 0 }}>
                Click Edit on any variant to update its INR/USD price, stock count, SKU, or colour.
              </p>
            </div>

            <button type="button" onClick={() => setShowAddVariant(!showAddVariant)} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <Plus size={14} /> Add Colour Variant
            </button>
          </div>

          {showAddVariant && (
            <form onSubmit={handleAddVariant} style={{ backgroundColor: 'var(--colour-parchment)', border: '1px solid var(--colour-border)', padding: '1.5rem', marginBottom: '1.75rem' }}>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', marginBottom: '1rem' }}>New Colour Variant</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Colour</label>
                  <input type="text" required value={newColour} onChange={(e) => setNewColour(e.target.value)} placeholder="Olive Green" className="form-input" />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Hex</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input type="color" value={newHex} onChange={(e) => setNewHex(e.target.value)} style={{ width: '2.5rem', height: '2.5rem', padding: 0, border: 'none' }} />
                    <input type="text" value={newHex} onChange={(e) => setNewHex(e.target.value)} className="form-input" />
                  </div>
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>SKU</label>
                  <input type="text" value={newSku} onChange={(e) => setNewSku(e.target.value)} className="form-input" />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Price (INR ₹)</label>
                  <input type="number" required value={newPrice} onChange={(e) => setNewPrice(e.target.value)} className="form-input" />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Price (USD $)</label>
                  <input type="number" value={newPriceUsd} onChange={(e) => setNewPriceUsd(e.target.value)} placeholder="Optional" className="form-input" />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Stock</label>
                  <input type="number" required value={newStock} onChange={(e) => setNewStock(e.target.value)} className="form-input" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="submit" disabled={isSaving} className="btn btn-primary btn-sm">Create Variant</button>
                <button type="button" onClick={() => setShowAddVariant(false)} className="btn btn-secondary btn-sm">Cancel</button>
              </div>
            </form>
          )}

          <div style={{ border: '1px solid var(--colour-border)', backgroundColor: 'var(--colour-paper)', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8125rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--colour-border)', backgroundColor: 'var(--colour-parchment)' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>Colour</th>
                  <th style={{ padding: '0.75rem 1rem' }}>SKU</th>
                  <th style={{ padding: '0.75rem 1rem' }}>INR (₹)</th>
                  <th style={{ padding: '0.75rem 1rem' }}>USD ($)</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Stock</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Active</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {variants.map((v) => {
                  const isEditing = editingVariantId === v.id && editVariantForm
                  const inr = v.prices.find((p) => p.currency === 'INR')?.amount_minor ?? 0
                  const usd = v.prices.find((p) => p.currency === 'USD')?.amount_minor ?? 0

                  if (isEditing && editVariantForm) {
                    return (
                      <tr key={v.id} style={{ borderBottom: '1px solid var(--colour-border-light)', backgroundColor: 'var(--colour-parchment)' }}>
                        <td style={{ padding: '0.75rem' }}>
                          <input type="text" value={editVariantForm.colour} onChange={(e) => setEditVariantForm({ ...editVariantForm, colour: e.target.value })} className="form-input" style={{ padding: '0.35rem', fontSize: '0.8125rem' }} />
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          <input type="text" value={editVariantForm.sku} onChange={(e) => setEditVariantForm({ ...editVariantForm, sku: e.target.value })} className="form-input" style={{ padding: '0.35rem', fontSize: '0.8125rem' }} />
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          <input type="number" value={editVariantForm.priceInr} onChange={(e) => setEditVariantForm({ ...editVariantForm, priceInr: e.target.value })} className="form-input" style={{ padding: '0.35rem', fontSize: '0.8125rem', width: '6rem' }} />
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          <input type="number" value={editVariantForm.priceUsd} placeholder="Auto" onChange={(e) => setEditVariantForm({ ...editVariantForm, priceUsd: e.target.value })} className="form-input" style={{ padding: '0.35rem', fontSize: '0.8125rem', width: '5rem' }} />
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          <input type="number" value={editVariantForm.stock} onChange={(e) => setEditVariantForm({ ...editVariantForm, stock: e.target.value })} className="form-input" style={{ padding: '0.35rem', fontSize: '0.8125rem', width: '4.5rem' }} />
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          <input type="checkbox" checked={editVariantForm.isActive} onChange={(e) => setEditVariantForm({ ...editVariantForm, isActive: e.target.checked })} />
                        </td>
                        <td style={{ padding: '0.75rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <button type="button" onClick={() => handleSaveVariantEdit(v.id)} disabled={isSaving} className="btn btn-primary btn-sm" style={{ marginRight: '0.375rem' }}>Save</button>
                          <button type="button" onClick={() => { setEditingVariantId(null); setEditVariantForm(null) }} className="btn btn-secondary btn-sm">Cancel</button>
                        </td>
                      </tr>
                    )
                  }

                  return (
                    <tr key={v.id} style={{ borderBottom: '1px solid var(--colour-border-light)' }}>
                      <td style={{ padding: '1rem', fontWeight: 600 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ width: '1rem', height: '1rem', borderRadius: '50%', backgroundColor: v.colour_hex || '#9A633F', border: '1px solid rgba(0,0,0,0.2)', display: 'inline-block' }} />
                          {v.colour || 'Unnamed'}
                        </div>
                      </td>
                      <td style={{ padding: '1rem', opacity: 0.7 }}>{v.sku || '—'}</td>
                      <td style={{ padding: '1rem', fontWeight: 500 }}>₹{(inr / 100).toLocaleString('en-IN')}</td>
                      <td style={{ padding: '1rem', opacity: 0.7 }}>{usd > 0 ? `$${(usd / 100).toFixed(0)}` : 'Auto'}</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ fontWeight: 500, color: v.stock_quantity <= 3 ? '#C0392B' : 'inherit' }}>
                          {v.stock_quantity} units
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>{v.is_active ? 'Active' : 'Disabled'}</td>
                      <td style={{ padding: '1rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button type="button" onClick={() => startEditVariant(v)} className="btn btn-secondary btn-sm" style={{ marginRight: '0.5rem', padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteVariant(v.id, v.colour)}
                          disabled={variants.length <= 1}
                          style={{ background: 'none', border: 'none', color: variants.length <= 1 ? '#ccc' : '#C0392B', cursor: variants.length <= 1 ? 'not-allowed' : 'pointer' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: IMAGES & UPLOADS */}
      {activeTab === 'images' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 400, margin: 0 }}>
                Product Cover &amp; Gallery Views
              </h2>
              <p style={{ fontSize: '0.8125rem', opacity: 0.65, marginTop: '0.25rem', margin: 0 }}>
                Upload new photos to Supabase Storage, paste image paths, or set the Primary cover image.
              </p>
            </div>
            <div>
              <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUploadFileToProduct} />
              <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isUploadingImage} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                {isUploadingImage ? <Loader2 size={14} className="animate-spin" /> : <><Camera size={14} /> Upload Photo</>}
              </button>
            </div>
          </div>

          <form onSubmit={handleAddImageByUrl} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', background: 'var(--colour-parchment)', border: '1px solid var(--colour-border)', padding: '1rem', marginBottom: '1.75rem' }}>
            <input
              type="text"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="Or add image URL / local path (e.g. /images/products/...)"
              className="form-input"
              style={{ flex: 1, minWidth: '220px' }}
            />
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem' }}>
              <input type="checkbox" checked={newImagePrimary} onChange={(e) => setNewImagePrimary(e.target.checked)} />
              Set as Primary Cover
            </label>
            <button type="submit" disabled={isSaving} className="btn btn-secondary btn-sm">Add Image</button>
          </form>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '1.25rem' }}>
            {images.map((img) => (
              <div key={img.id} style={{ border: '1px solid var(--colour-border)', backgroundColor: 'var(--colour-paper)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ position: 'relative', aspectRatio: '1/1', backgroundColor: 'var(--colour-parchment)' }}>
                  <Image src={img.url} alt={img.alt || ''} fill style={{ objectFit: 'contain', padding: '0.5rem' }} />
                  {img.is_primary && (
                    <span style={{ position: 'absolute', top: '0.5rem', left: '0.5rem', backgroundColor: 'var(--colour-espresso)', color: 'var(--colour-ivory)', fontSize: '0.625rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', padding: '0.2rem 0.5rem' }}>
                      Primary
                    </span>
                  )}
                </div>

                <div style={{ padding: '0.875rem' }}>
                  <select
                    value={img.variant_id || ''}
                    onChange={(e) => handleAssignImage(img.id, e.target.value || null, img.is_primary)}
                    style={{ width: '100%', padding: '0.375rem', fontSize: '0.75rem', border: '1px solid var(--colour-border)', marginBottom: '0.625rem' }}
                  >
                    <option value="">General (All Colours)</option>
                    {variants.map((v) => (
                      <option key={v.id} value={v.id}>{v.colour}</option>
                    ))}
                  </select>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleAssignImage(img.id, img.variant_id, true)}
                      disabled={img.is_primary}
                      style={{ fontSize: '0.6875rem', background: 'none', border: 'none', color: img.is_primary ? '#999' : 'var(--colour-cognac)', fontWeight: 600, cursor: img.is_primary ? 'default' : 'pointer' }}
                    >
                      {img.is_primary ? 'Primary Cover' : 'Make Primary'}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {img.status !== 'approved' && (
                        <button type="button" onClick={() => updateImageStatusAction(img.id, 'approved', product.id)} style={{ fontSize: '0.6875rem', backgroundColor: '#065f46', color: '#fff', border: 'none', padding: '0.2rem 0.45rem', cursor: 'pointer' }}>
                          Approve
                        </button>
                      )}
                      <button type="button" onClick={() => handleDeleteImage(img.id)} style={{ background: 'none', border: 'none', color: '#C0392B', cursor: 'pointer' }} title="Delete image">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PERSONALISATION CALIBRATION */}
      {activeTab === 'personalisation' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 420px) 1fr', gap: '2.5rem', alignItems: 'start' }}>
          <div style={{ backgroundColor: 'var(--colour-paper)', border: '1px solid var(--colour-border)', padding: '1.75rem' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: '1.25rem' }}>Personalisation Settings</h2>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={personalisationEnabled} onChange={(e) => setPersonalisationEnabled(e.target.checked)} />
                <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Enable Complimentary Monogramming</span>
              </label>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Max Initials Length</label>
              <input type="number" min={1} max={5} value={maxChars} onChange={(e) => setMaxChars(Number(e.target.value))} className="form-input" style={{ width: '6rem' }} />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '0.5rem' }}>Available Finishes</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {[
                  { id: 'blind', label: 'Blind Hot Deboss' },
                  { id: 'gold', label: '24K Gold Foil' },
                  { id: 'silver', label: 'Sterling Silver Foil' },
                ].map((f) => (
                  <label key={f.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
                    <input
                      type="checkbox"
                      checked={styles.includes(f.id)}
                      onChange={(e) => {
                        if (e.target.checked) setStyles([...styles, f.id])
                        else setStyles(styles.filter((s) => s !== f.id))
                      }}
                    />
                    <span>{f.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--colour-border)', paddingTop: '1.25rem', marginBottom: '1.5rem' }}>
              <div style={{ marginBottom: '0.875rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}><span>X Position</span><strong>{placement.x_percent}%</strong></div>
                <input type="range" min={10} max={90} value={placement.x_percent} onChange={(e) => setPlacement({ ...placement, x_percent: Number(e.target.value) })} style={{ width: '100%' }} />
              </div>
              <div style={{ marginBottom: '0.875rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}><span>Y Position</span><strong>{placement.y_percent}%</strong></div>
                <input type="range" min={10} max={90} value={placement.y_percent} onChange={(e) => setPlacement({ ...placement, y_percent: Number(e.target.value) })} style={{ width: '100%' }} />
              </div>
              <div style={{ marginBottom: '0.875rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}><span>Scale</span><strong>{placement.scale || 1.0}×</strong></div>
                <input type="range" min={0.5} max={2.0} step={0.05} value={placement.scale || 1.0} onChange={(e) => setPlacement({ ...placement, scale: Number(e.target.value) })} style={{ width: '100%' }} />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}><span>Rotation</span><strong>{placement.rotation_deg || 0}&deg;</strong></div>
                <input type="range" min={-20} max={20} value={placement.rotation_deg || 0} onChange={(e) => setPlacement({ ...placement, rotation_deg: Number(e.target.value) })} style={{ width: '100%' }} />
              </div>
            </div>

            <button type="button" onClick={() => handleSaveDetails()} disabled={isSaving} className="btn btn-primary btn-full">
              {isSaving ? <Loader2 size={14} className="animate-spin" /> : 'Save Personalisation Calibration'}
            </button>
          </div>

          <div>
            <div style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Live Calibration Preview</span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input type="text" maxLength={3} value={previewInitials} onChange={(e) => setPreviewInitials(e.target.value.toUpperCase())} style={{ width: '4rem', padding: '0.25rem', fontSize: '0.75rem', textAlign: 'center', fontWeight: 600 }} />
                <select value={previewFinish} onChange={(e) => setPreviewFinish(e.target.value as any)} style={{ fontSize: '0.75rem', padding: '0.25rem' }}>
                  <option value="blind">Blind Deboss</option>
                  <option value="gold">Gold Foil</option>
                  <option value="silver">Silver Foil</option>
                </select>
              </div>
            </div>

            <div style={{ position: 'relative', aspectRatio: '1/1', overflow: 'hidden', backgroundColor: 'var(--colour-parchment)', border: '1px solid var(--colour-border)', maxWidth: '460px' }}>
              {primaryImage ? <Image src={primaryImage.url} alt={name} fill style={{ objectFit: 'contain', padding: '1rem' }} /> : null}
              <LiveInitialsPreview initials={previewInitials} finish={previewFinish} placement={placement} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
