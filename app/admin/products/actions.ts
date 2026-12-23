'use server'

import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { logAdminAudit } from '@/lib/admin/audit'

/**
 * Toggle a product between 'published' (visible to customers) and 'draft' (hidden from store)
 */
export async function toggleProductStatusAction(productId: string, currentStatus: string) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  const newStatus = currentStatus === 'published' ? 'draft' : 'published'

  const { error } = await supabase
    .from('products')
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq('id', productId)

  if (error) {
    console.error('Failed to toggle product status:', error)
    return { error: error.message }
  }

  await logAdminAudit(supabase, {
    adminId: admin.id,
    action: 'toggle_product_status',
    resource: 'products',
    resourceId: productId,
    details: { previous_status: currentStatus, new_status: newStatus },
  })

  revalidatePath('/admin/products')
  revalidatePath('/shop')
  revalidatePath('/collections')
  revalidatePath('/search')
  revalidatePath('/')
  return { success: true, newStatus }
}

/**
 * Permanently delete a product and its associated variants/prices/images
 */
export async function deleteProductAction(productId: string) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  // Clear cart_items referencing this product first so FK never blocks deletion
  await supabase.from('cart_items').delete().eq('product_id', productId)

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', productId)

  if (error) {
    console.error('Failed to delete product:', error)
    return { error: error.message }
  }

  await logAdminAudit(supabase, {
    adminId: admin.id,
    action: 'delete_product',
    resource: 'products',
    resourceId: productId,
  })

  revalidatePath('/admin/products')
  revalidatePath('/shop')
  revalidatePath('/collections')
  revalidatePath('/search')
  revalidatePath('/')
  return { success: true }
}
