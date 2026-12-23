import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { CollectionsClient, type AdminCollectionRow } from './CollectionsClient'

export const metadata = { title: 'Manage Collections — Admin' }
export const dynamic = 'force-dynamic'

export default async function AdminCollectionsPage() {
  await requireAdmin()
  const supabase = await createAdminClient()

  const [{ data: cols }, { data: links }] = await Promise.all([
    supabase
      .from('collections')
      .select('id, name, slug, description, image_url, sort_order')
      .order('sort_order', { ascending: true }),
    supabase.from('product_collections').select('collection_id'),
  ])

  const counts = new Map<string, number>()
  for (const row of links ?? []) {
    counts.set(row.collection_id, (counts.get(row.collection_id) ?? 0) + 1)
  }

  const rows: AdminCollectionRow[] = (cols ?? []).map((c) => ({
    ...c,
    sort_order: c.sort_order ?? 0,
    productCount: counts.get(c.id) ?? 0,
  }))

  return <CollectionsClient collections={rows} />
}
