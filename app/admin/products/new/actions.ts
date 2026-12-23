'use server'

import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { logAdminAudit } from '@/lib/admin/audit'

export interface CreateProductInput {
  name: string
  slug: string
  collectionId: string
  shortDescription: string
  description: string
  status: 'draft' | 'published'
  isFeatured: boolean
  priceInr: number // rupees (e.g. 14999)
  priceUsd?: number // optional USD (e.g. 180)
  colour: string // e.g. "Cognac"
  stockQuantity: number
  sku: string
  imageUrl: string
  secondaryImageUrl?: string
  materialDescription?: string
  dimensionsCm?: string
  weightGrams?: number
  personalisationEnabled: boolean
  personalisationMaxChars?: number
}

export async function createProductAction(formData: CreateProductInput) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  const cleanSlug = formData.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  if (!cleanSlug || !formData.name.trim()) {
    return { error: 'Product name and slug are required.' }
  }

  const personalisation = formData.personalisationEnabled
    ? {
        enabled: true,
        label: 'Complimentary Monogramming',
        max_chars: formData.personalisationMaxChars || 3,
        allowed_pattern: '^[A-Z0-9]{1,3}$',
        styles: ['blind', 'gold', 'silver'],
        placement: {
          x_percent: 50,
          y_percent: 68,
          scale: 1.0,
          rotation_deg: 0,
          max_width_percent: 55,
        },
      }
    : null

  const { data: product, error: productError } = await supabase
    .from('products')
    .insert({
      name: formData.name.trim(),
      slug: cleanSlug,
      short_description: formData.shortDescription.trim(),
      description: formData.description.trim(),
      status: formData.status,
      is_featured: formData.isFeatured,
      is_demo: false,
      personalisation,
      material_description: formData.materialDescription?.trim() || 'Full-grain vegetable-tanned bovine leather',
      dimensions_cm: formData.dimensionsCm?.trim() || null,
      weight_grams: formData.weightGrams ? Number(formData.weightGrams) : null,
    })
    .select('id, slug')
    .single()

  if (productError || !product) {
    console.error('Failed to create product:', productError)
    return { error: productError?.message || 'Failed to insert product record.' }
  }

  const productId = product.id

  if (formData.collectionId) {
    await supabase.from('product_collections').insert({
      product_id: productId,
      collection_id: formData.collectionId,
    })
  }

  const cleanSku = formData.sku.trim() || `CBR-${cleanSlug.slice(0, 4).toUpperCase()}-${Date.now().toString().slice(-4)}`
  const { data: variant, error: variantError } = await supabase
    .from('product_variants')
    .insert({
      product_id: productId,
      sku: cleanSku,
      colour: formData.colour.trim() || 'Cognac',
      colour_hex: '#9A633F',
      stock_quantity: Math.max(0, formData.stockQuantity),
      allow_backorder: false,
      is_active: true,
      personalisation_enabled: formData.personalisationEnabled,
    })
    .select('id')
    .single()

  if (variantError || !variant) {
    console.error('Failed to create variant:', variantError)
  }

  const amountMinor = Math.round(Number(formData.priceInr) * 100)
  if (variant?.id && amountMinor > 0) {
    await supabase.from('product_prices').insert({
      product_id: productId,
      variant_id: variant.id,
      currency: 'INR',
      amount_minor: amountMinor,
    })

    if (formData.priceUsd && Number(formData.priceUsd) > 0) {
      await supabase.from('product_prices').insert({
        product_id: productId,
        variant_id: variant.id,
        currency: 'USD',
        amount_minor: Math.round(Number(formData.priceUsd) * 100),
      })
    }
  }

  const primaryUrl = formData.imageUrl.trim()
  if (primaryUrl) {
    await supabase.from('product_images').insert({
      product_id: productId,
      variant_id: variant?.id ?? null,
      url: primaryUrl,
      alt: formData.name.trim(),
      sort_order: 1,
      is_primary: true,
      status: 'approved',
    })
  }

  if (formData.secondaryImageUrl?.trim()) {
    await supabase.from('product_images').insert({
      product_id: productId,
      variant_id: null,
      url: formData.secondaryImageUrl.trim(),
      alt: `${formData.name.trim()} alternate view`,
      sort_order: 2,
      is_primary: false,
      status: 'approved',
    })
  }

  await logAdminAudit(supabase, {
    adminId: admin.id,
    action: 'create_product',
    resource: 'products',
    resourceId: productId,
    details: { slug: product.slug, name: formData.name.trim(), status: formData.status },
  })

  revalidatePath('/shop')
  revalidatePath('/collections')
  revalidatePath('/admin/products')
  revalidatePath('/')

  return { success: true, slug: product.slug, id: productId }
}
