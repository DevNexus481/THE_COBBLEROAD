'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { logAdminAudit } from '@/lib/admin/audit'

export interface CollectionPayload {
  name: string
  slug: string
  description: string
  imageUrl: string
  sortOrder: number
}

function normaliseSlug(raw: string, fallbackName: string): string {
  const source = raw.trim() || fallbackName.trim()
  return source
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `collection-${Date.now()}`
}

export async function createCollectionAction(input: CollectionPayload) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  const name = input.name.trim()
  if (!name) {
    return { error: 'Collection name is required.' }
  }

  const slug = normaliseSlug(input.slug, name)
  const { data: existing } = await supabase
    .from('collections')
    .select('id')
    .eq('slug', slug)
    .maybeSingle()

  if (existing) {
    return { error: `A collection with slug "${slug}" already exists.` }
  }

  const { data: created, error } = await supabase
    .from('collections')
    .insert({
      name,
      slug,
      description: input.description.trim() || null,
      image_url: input.imageUrl.trim() || null,
      sort_order: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    })
    .select('*')
    .single()

  if (error || !created) {
    return { error: error?.message || 'Could not create collection.' }
  }

  await logAdminAudit(supabase, {
    adminId: admin.id,
    action: 'create_collection',
    resource: 'collections',
    resourceId: created.id,
    details: { name, slug },
  })

  revalidatePath('/admin/collections')
  revalidatePath('/collections')
  revalidatePath('/shop')
  return { success: true, collection: created }
}

export async function updateCollectionAction(id: string, input: CollectionPayload) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  const name = input.name.trim()
  if (!name) {
    return { error: 'Collection name is required.' }
  }

  const slug = normaliseSlug(input.slug, name)
  const { data: conflict } = await supabase
    .from('collections')
    .select('id')
    .eq('slug', slug)
    .neq('id', id)
    .maybeSingle()

  if (conflict) {
    return { error: `Another collection already uses slug "${slug}".` }
  }

  const { error } = await supabase
    .from('collections')
    .update({
      name,
      slug,
      description: input.description.trim() || null,
      image_url: input.imageUrl.trim() || null,
      sort_order: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    })
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  await logAdminAudit(supabase, {
    adminId: admin.id,
    action: 'update_collection',
    resource: 'collections',
    resourceId: id,
    details: { name, slug, sortOrder: input.sortOrder },
  })

  revalidatePath('/admin/collections')
  revalidatePath('/collections')
  revalidatePath(`/collections/${slug}`)
  revalidatePath('/shop')
  return { success: true }
}

export async function deleteCollectionAction(id: string, slug: string) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  // Remove only join rows; individual products remain intact in the catalogue
  await supabase.from('product_collections').delete().eq('collection_id', id)

  const { error } = await supabase.from('collections').delete().eq('id', id)
  if (error) {
    return { error: error.message }
  }

  await logAdminAudit(supabase, {
    adminId: admin.id,
    action: 'delete_collection',
    resource: 'collections',
    resourceId: id,
    details: { slug },
  })

  revalidatePath('/admin/collections')
  revalidatePath('/collections')
  revalidatePath(`/collections/${slug}`)
  revalidatePath('/shop')
  return { success: true }
}
