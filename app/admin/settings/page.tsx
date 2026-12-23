import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { SettingsClient } from './SettingsClient'

export const metadata = { title: 'Settings & Audit Log — Admin' }
export const dynamic = 'force-dynamic'

export default async function AdminSettingsPage() {
  await requireAdmin()
  const supabase = await createAdminClient()

  const [{ data: settings }, { data: logs }] = await Promise.all([
    supabase
      .from('site_settings')
      .select('id, announcement_text, announcement_enabled, contact_email, whatsapp_number, instagram_url, facebook_url, updated_at')
      .limit(1)
      .maybeSingle(),
    supabase
      .from('admin_audit_logs')
      .select('id, admin_id, action, resource, resource_id, details, created_at')
      .order('created_at', { ascending: false })
      .limit(30),
  ])

  // Look up admin emails for audit rows
  const adminIds = Array.from(
    new Set((logs ?? []).map((l) => l.admin_id).filter(Boolean) as string[])
  )
  const adminNames = new Map<string, string>()
  if (adminIds.length > 0) {
    const { data: admins } = await supabase
      .from('profiles')
      .select('id, email, full_name')
      .in('id', adminIds)
    for (const a of admins ?? []) {
      adminNames.set(a.id, a.full_name || a.email || a.id)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 400, color: 'var(--colour-espresso)' }}>
          Settings &amp; Audit Log
        </h1>
        <p style={{ fontSize: '0.875rem', opacity: 0.6, marginTop: '0.25rem' }}>
          Manage storefront announcement, contact channels, and view recent admin actions
        </p>
      </div>

      <SettingsClient
        initial={{
          id: settings?.id ?? null,
          announcement_text: settings?.announcement_text ?? '',
          announcement_enabled: settings?.announcement_enabled ?? true,
          contact_email: settings?.contact_email ?? '',
          whatsapp_number: settings?.whatsapp_number ?? '',
          instagram_url: settings?.instagram_url ?? '',
          facebook_url: settings?.facebook_url ?? '',
          updated_at: settings?.updated_at ?? null,
        }}
      />

      {/* Audit Log */}
      <div style={{ background: 'var(--colour-paper)', border: '1px solid var(--colour-border)' }}>
        <div style={{ padding: '1.125rem 1.5rem', borderBottom: '1px solid var(--colour-border)' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', fontWeight: 400 }}>
            Recent Admin Activity ({logs?.length ?? 0})
          </h2>
        </div>

        {logs && logs.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8125rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--colour-border)', backgroundColor: 'var(--colour-parchment)', fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.7 }}>
                  <th style={{ padding: '0.75rem 1rem' }}>Timestamp</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Admin</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Action</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Resource</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid var(--colour-border)' }}>
                    <td style={{ padding: '0.75rem 1rem', whiteSpace: 'nowrap', opacity: 0.7 }}>
                      {new Date(log.created_at).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      {log.admin_id ? adminNames.get(log.admin_id) || log.admin_id.slice(0, 8) : 'System'}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 500, fontFamily: 'monospace' }}>
                      {log.action}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span>{log.resource}</span>
                      {log.resource_id && (
                        <span style={{ opacity: 0.55, marginLeft: '0.35rem', fontFamily: 'monospace' }}>
                          {log.resource_id.slice(0, 8)}
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontSize: '0.75rem', opacity: 0.75, maxWidth: '320px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {log.details ? JSON.stringify(log.details) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ padding: '2rem 1.5rem', fontSize: '0.875rem', opacity: 0.6 }}>
            No admin audit entries recorded yet. Edits to products, collections, orders, or settings will appear here.
          </p>
        )}
      </div>
    </div>
  )
}
