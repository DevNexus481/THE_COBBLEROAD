'use server'

import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { logAdminAudit } from '@/lib/admin/audit'

const ALLOWED_STATUSES = [
  'pending',
  'payment_pending',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
  'failed',
] as const

export async function updateOrderFulfillmentAction(input: {
  orderId: string
  status: string
  trackingNumber: string
  notes: string
}) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  if (!ALLOWED_STATUSES.includes(input.status as any)) {
    return { error: 'Invalid order status.' }
  }

  const { data: existing, error: fetchErr } = await supabase
    .from('orders')
    .select('id, order_number, status')
    .eq('id', input.orderId)
    .single()

  if (fetchErr || !existing) {
    return { error: 'Order not found.' }
  }

  const { error } = await supabase
    .from('orders')
    .update({
      status: input.status,
      tracking_number: input.trackingNumber.trim() || null,
      notes: input.notes.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', input.orderId)

  if (error) {
    return { error: error.message }
  }

  // Restore inventory if moving from a paid/active order into cancelled or refunded
  const activePaidStatuses = ['paid', 'processing', 'shipped']
  const cancelStatuses = ['cancelled', 'refunded']
  if (activePaidStatuses.includes(existing.status) && cancelStatuses.includes(input.status)) {
    const { data: items } = await supabase
      .from('order_items')
      .select('variant_id, quantity')
      .eq('order_id', input.orderId)

    for (const item of items || []) {
      if (item.variant_id && item.quantity > 0) {
        const { data: variant } = await supabase
          .from('product_variants')
          .select('stock_quantity')
          .eq('id', item.variant_id)
          .single()
        if (variant) {
          await supabase
            .from('product_variants')
            .update({ stock_quantity: variant.stock_quantity + item.quantity })
            .eq('id', item.variant_id)
        }
      }
    }
  }

  await logAdminAudit(supabase, {
    adminId: admin.id,
    action: 'update_order_fulfillment',
    resource: 'orders',
    resourceId: input.orderId,
    details: {
      order_number: existing.order_number,
      previous_status: existing.status,
      new_status: input.status,
      tracking_number: input.trackingNumber.trim() || null,
    },
  })

  revalidatePath('/admin')
  revalidatePath('/admin/orders')
  revalidatePath(`/admin/orders/${input.orderId}`)
  return { success: true }
}
