'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { logAdminAudit } from '@/lib/admin/audit'

export interface SiteSettingsInput {
  id: string | null
  announcementText: string
  announcementEnabled: boolean
  contactEmail: string
  whatsappNumber: string
  instagramUrl: string
  facebookUrl: string
}

export async function updateSiteSettingsAction(input: SiteSettingsInput) {
  const admin = await requireAdmin()
  const supabase = await createAdminClient()

  const payload = {
    announcement_text: input.announcementText.trim() || null,
    announcement_enabled: input.announcementEnabled,
    contact_email: input.contactEmail.trim() || null,
    whatsapp_number: input.whatsappNumber.trim() || null,
    instagram_url: input.instagramUrl.trim() || null,
    facebook_url: input.facebookUrl.trim() || null,
    updated_at: new Date().toISOString(),
  }

  let targetId = input.id
  if (targetId) {
    const { error } = await supabase.from('site_settings').update(payload).eq('id', targetId)
    if (error) return { error: error.message }
  } else {
    const { data: existing } = await supabase.from('site_settings').select('id').limit(1).maybeSingle()
    if (existing?.id) {
      targetId = existing.id
      const { error } = await supabase.from('site_settings').update(payload).eq('id', targetId)
      if (error) return { error: error.message }
    } else {
      const { data: inserted, error } = await supabase
        .from('site_settings')
        .insert(payload)
        .select('id')
        .single()
      if (error) return { error: error.message }
      targetId = inserted?.id ?? null
    }
  }

  await logAdminAudit(supabase, {
    adminId: admin.id,
    action: 'update_site_settings',
    resource: 'site_settings',
    resourceId: targetId,
    details: { announcementEnabled: input.announcementEnabled },
  })

  revalidatePath('/admin/settings')
  revalidatePath('/')
  return { success: true }
}
