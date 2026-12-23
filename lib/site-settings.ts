import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'

export interface PublicSiteSettings {
  announcementText: string | null
  announcementEnabled: boolean
  instagramUrl: string | null
  facebookUrl: string | null
  whatsappNumber: string | null
  contactEmail: string | null
}

const DEFAULT_SETTINGS: PublicSiteSettings = {
  announcementText: null,
  announcementEnabled: true,
  instagramUrl: null,
  facebookUrl: null,
  whatsappNumber: '+91 9654572424',
  contactEmail: 'info@thecobbleroad.com',
}

export async function getSiteSettings(): Promise<PublicSiteSettings> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_SETTINGS
  }

  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('site_settings')
      .select('announcement_text, announcement_enabled, instagram_url, facebook_url, whatsapp_number, contact_email')
      .limit(1)
      .maybeSingle()

    if (!data) return DEFAULT_SETTINGS

    return {
      announcementText: data.announcement_text || null,
      announcementEnabled: data.announcement_enabled !== false,
      instagramUrl: data.instagram_url || null,
      facebookUrl: data.facebook_url || null,
      whatsappNumber: data.whatsapp_number || DEFAULT_SETTINGS.whatsappNumber,
      contactEmail: data.contact_email || DEFAULT_SETTINGS.contactEmail,
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}
