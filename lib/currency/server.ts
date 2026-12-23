import { cookies } from 'next/headers'
import type { CurrencyCode } from '@/types'

export async function getServerCurrency(): Promise<CurrencyCode> {
  try {
    const cookieStore = await cookies()
    const raw = cookieStore.get('cobleroad_currency')?.value
    return raw === 'USD' ? 'USD' : 'INR'
  } catch {
    return 'INR'
  }
}
