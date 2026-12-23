'use server'

import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { logAdminAudit } from '@/lib/admin/audit'
import type { PersonalisationPlacement } from '@/types'

export interface UpdateProductInput {
  productId: string
  slug?: string
  name: string
  shortDescription?: string
  description?: string
  status: 'draft' | 'published' | 'archived'
  isFeatured?: boolean
  materialDescription?: string
  dimensionsCm?: string
  weightGrams?: number | null
  collectionIds?: string[]
  personalisationEnabled: boolean
  personalisationMaxChars?: number
  personalisationStyles?: string[]
  placement?: PersonalisationPlacement
}

export interface UpsertVariantInput {
  variantId?: string
  productId: string
  colour: string
  colourHex: string
  sku: string
  stockQuantity: number
  priceInr: number
  priceUsd?: number
  personalisationEnabled: boolean
  isActive: boolean
}

export async function updateProductDetailsAction(input: UpdateProductInput) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  const personalisation = input.personalisationEnabled
    ? {
        enabled: true,
        label: 'Complimentary Monogramming',
        max_chars: input.personalisationMaxChars || 3,
        allowed_pattern: '^[A-Z0-9]{1,3}$',
        styles: input.personalisationStyles || ['blind', 'gold', 'silver'],
        placement: input.placement || {
          x_percent: 50,
          y_percent: 68,
          scale: 1.0,
          rotation_deg: 0,
          max_width_percent: 55,
        },
      }
    : null

  const updatePayload: Record<string, any> = {
    name: input.name.trim(),
    short_description: input.shortDescription?.trim() || null,
    description: input.description?.trim() || null,
    status: input.status,
    personalisation,
    updated_at: new Date().toISOString(),
  }

  if (typeof input.isFeatured === 'boolean') {
    updatePayload.is_featured = input.isFeatured
  }
  if (input.materialDescription !== undefined) {
    updatePayload.material_description = input.materialDescription.trim() || null
  }
  if (input.dimensionsCm !== undefined) {
    updatePayload.dimensions_cm = input.dimensionsCm.trim() || null
  }
  if (input.weightGrams !== undefined) {
    updatePayload.weight_grams = input.weightGrams ? Number(input.weightGrams) : null
  }

  const { data: updated, error } = await supabase
    .from('products')
    .update(updatePayload)
    .eq('id', input.productId)
    .select('slug')
    .single()

  if (error) {
    console.error('[updateProductDetailsAction]', error)
    return { error: error.message }
  }

  // Update collection links if provided
  if (Array.isArray(input.collectionIds)) {
    await supabase.from('product_collections').delete().eq('product_id', input.productId)
    if (input.collectionIds.length > 0) {
      await supabase.from('product_collections').insert(
        input.collectionIds.map((cid) => ({
          product_id: input.productId,
          collection_id: cid,
        }))
      )
    }
  }

  await logAdminAudit(supabase, {
    adminId: admin.id,
    action: 'update_product',
    resource: 'products',
    resourceId: input.productId,
    details: { name: input.name.trim(), status: input.status },
  })

  revalidatePath('/')
  revalidatePath('/shop')
  revalidatePath('/collections')
  revalidatePath('/search')
  revalidatePath('/admin/products')
  revalidatePath(`/admin/products/${input.productId}`)
  if (updated?.slug) {
    revalidatePath(`/products/${updated.slug}`)
  }

  return { success: true }
}

async function upsertVariantPrice(
  supabase: any,
  productId: string,
  variantId: string,
  currency: 'INR' | 'USD',
  amountMajor: number
) {
  const amountMinor = Math.round(Number(amountMajor) * 100)
  const { data: existingPrice } = await supabase
    .from('product_prices')
    .select('id')
    .eq('variant_id', variantId)
    .eq('currency', currency)
    .maybeSingle()

  if (amountMinor > 0) {
    if (existingPrice?.id) {
      await supabase
        .from('product_prices')
        .update({ amount_minor: amountMinor })
        .eq('id', existingPrice.id)
    } else {
      await supabase.from('product_prices').insert({
        product_id: productId,
        variant_id: variantId,
        currency,
        amount_minor: amountMinor,
      })
    }
  } else if (currency === 'USD' && existingPrice?.id) {
    // Allow clearing optional USD override
    await supabase.from('product_prices').delete().eq('id', existingPrice.id)
  }
}

export async function upsertVariantAction(input: UpsertVariantInput) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  try {
    let variantId = input.variantId

    if (variantId) {
      const { error: variantError } = await supabase
        .from('product_variants')
        .update({
          colour: input.colour.trim(),
          colour_hex: input.colourHex.trim(),
          sku: input.sku.trim(),
          stock_quantity: Math.max(0, input.stockQuantity),
          personalisation_enabled: input.personalisationEnabled,
          is_active: input.isActive,
          updated_at: new Date().toISOString(),
        })
        .eq('id', variantId)

      if (variantError) throw variantError
    } else {
      const { data: created, error: createError } = await supabase
        .from('product_variants')
        .insert({
          product_id: input.productId,
          colour: input.colour.trim(),
          colour_hex: input.colourHex.trim(),
          sku: input.sku.trim(),
          stock_quantity: Math.max(0, input.stockQuantity),
          personalisation_enabled: input.personalisationEnabled,
          is_active: input.isActive,
        })
        .select('id')
        .single()

      if (createError || !created) throw createError
      variantId = created.id
    }

    if (variantId) {
      await upsertVariantPrice(supabase, input.productId, variantId, 'INR', input.priceInr)
      if (input.priceUsd !== undefined) {
        await upsertVariantPrice(supabase, input.productId, variantId, 'USD', input.priceUsd)
      }
    }

    await logAdminAudit(supabase, {
      adminId: admin.id,
      action: input.variantId ? 'update_variant' : 'create_variant',
      resource: 'product_variants',
      resourceId: variantId,
      details: {
        product_id: input.productId,
        colour: input.colour.trim(),
        price_inr: input.priceInr,
        stock: input.stockQuantity,
      },
    })

    revalidatePath('/')
    revalidatePath('/shop')
    revalidatePath(`/admin/products/${input.productId}`)
    return { success: true, variantId }
  } catch (err: any) {
    console.error('[upsertVariantAction]', err)
    return { error: err.message || 'Failed to save variant' }
  }
}

export async function deleteVariantAction(variantId: string, productId: string) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  await supabase.from('cart_items').delete().eq('variant_id', variantId)
  await supabase.from('product_prices').delete().eq('variant_id', variantId)
  await supabase.from('product_images').update({ variant_id: null }).eq('variant_id', variantId)

  const { error } = await supabase.from('product_variants').delete().eq('id', variantId)
  if (error) {
    return { error: error.message }
  }

  await logAdminAudit(supabase, {
    adminId: admin.id,
    action: 'delete_variant',
    resource: 'product_variants',
    resourceId: variantId,
    details: { product_id: productId },
  })

  revalidatePath('/')
  revalidatePath('/shop')
  revalidatePath(`/admin/products/${productId}`)
  return { success: true }
}

export async function assignVariantImageAction(
  imageId: string,
  variantId: string | null,
  isPrimary: boolean,
  productId: string
) {
  await requireAdmin()
  const supabase = await createAdminClient()

  if (isPrimary) {
    await supabase
      .from('product_images')
      .update({ is_primary: false })
      .eq('product_id', productId)
  }

  const { error } = await supabase
    .from('product_images')
    .update({
      variant_id: variantId || null,
      is_primary: isPrimary,
      status: 'approved',
    })
    .eq('id', imageId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
  revalidatePath('/shop')
  revalidatePath(`/admin/products/${productId}`)
  return { success: true }
}

export async function addProductImageAction(input: {
  productId: string
  url: string
  alt?: string
  variantId?: string | null
  isPrimary?: boolean
}) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  const cleanUrl = input.url.trim()
  if (!cleanUrl) {
    return { error: 'Image URL is required.' }
  }

  if (input.isPrimary) {
    await supabase
      .from('product_images')
      .update({ is_primary: false })
      .eq('product_id', input.productId)
  }

  const { data: existing } = await supabase
    .from('product_images')
    .select('sort_order')
    .eq('product_id', input.productId)
    .order('sort_order', { ascending: false })
    .limit(1)

  const nextSort = ((existing?.[0]?.sort_order ?? 0) as number) + 1

  const { data: inserted, error } = await supabase
    .from('product_images')
    .insert({
      product_id: input.productId,
      variant_id: input.variantId || null,
      url: cleanUrl,
      alt: input.alt?.trim() || 'Product gallery image',
      sort_order: nextSort,
      is_primary: Boolean(input.isPrimary),
      status: 'approved',
    })
    .select('id, url, alt, variant_id, is_primary, status, sort_order')
    .single()

  if (error || !inserted) {
    return { error: error?.message || 'Failed to add image.' }
  }

  await logAdminAudit(supabase, {
    adminId: admin.id,
    action: 'add_product_image',
    resource: 'product_images',
    resourceId: inserted.id,
    details: { product_id: input.productId, url: cleanUrl },
  })

  revalidatePath('/')
  revalidatePath('/shop')
  revalidatePath(`/admin/products/${input.productId}`)
  return { success: true, image: inserted }
}

export async function deleteProductImageAction(imageId: string, productId: string) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  const { error } = await supabase
    .from('product_images')
    .delete()
    .eq('id', imageId)

  if (error) {
    return { error: error.message }
  }

  await logAdminAudit(supabase, {
    adminId: admin.id,
    action: 'delete_product_image',
    resource: 'product_images',
    resourceId: imageId,
    details: { product_id: productId },
  })

  revalidatePath('/')
  revalidatePath('/shop')
  revalidatePath(`/admin/products/${productId}`)
  return { success: true }
}

export async function updateImageStatusAction(
  imageId: string,
  status: 'approved' | 'draft_generated' | 'rejected',
  productId: string
) {
  await requireAdmin()
  const supabase = await createAdminClient()

  const { error } = await supabase
    .from('product_images')
    .update({ status })
    .eq('id', imageId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/admin/products/${productId}`)
  return { success: true }
}
