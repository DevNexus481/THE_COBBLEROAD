import type { CurrencyCode } from '@/types'

const INDIA_TIMEZONES = new Set(['Asia/Kolkata', 'Asia/Calcutta'])

/**
 * Rough geographic bounding box covering mainland India, Andaman & Nicobar, and Lakshadweep.
 * Used client-side when the browser grants geolocation permission so no external geocoder is needed.
 */
export function isCoordinatesInIndia(latitude: number, longitude: number): boolean {
  return latitude >= 6.5 && latitude <= 37.2 && longitude >= 68.1 && longitude <= 97.4
}

/**
 * Synchronous region inference from the browser's system timezone.
 */
export function inferCurrencyFromTimezone(): CurrencyCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (tz && INDIA_TIMEZONES.has(tz)) {
      return 'INR'
    }
    if (tz) {
      return 'USD'
    }
  } catch {
    // Ignore Intl errors
  }
  return 'INR'
}

export function currencyFromCoordinates(latitude: number, longitude: number): CurrencyCode {
  return isCoordinatesInIndia(latitude, longitude) ? 'INR' : 'USD'
}
