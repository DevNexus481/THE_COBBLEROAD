import type { SupabaseClient } from '@supabase/supabase-js'

export interface AuditLogInput {
  adminId?: string | null
  action: string
  resource: string
  resourceId?: string | null
  details?: Record<string, unknown> | null
}

/**
 * Records an admin action in `admin_audit_logs`. Failures are logged without
 * blocking the primary mutation.
 */
export async function logAdminAudit(
  supabase: SupabaseClient,
  input: AuditLogInput
): Promise<void> {
  try {
    await supabase.from('admin_audit_logs').insert({
      admin_id: input.adminId ?? null,
      action: input.action,
      resource: input.resource,
      resource_id: input.resourceId ?? null,
      details: input.details ?? null,
    })
  } catch (err) {
    console.warn('[logAdminAudit] Failed to write audit log:', err)
  }
}
