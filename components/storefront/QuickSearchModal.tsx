'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Search, X, ArrowRight, Loader2 } from 'lucide-react'
import { formatAmount } from '@/lib/currency'
import { useCart } from './CartProvider'
import type { CurrencyCode } from '@/types'

interface QuickSearchModalProps {
  isOpen: boolean
  onClose: () => void
}

interface SearchHit {
  id: string
  slug: string
  name: string
  shortDescription: string | null
  imageUrl: string | null
  priceMinor: number
  currency: CurrencyCode
}

const SEARCH_SUGGESTIONS = [
  'Laptop Bag',
  'Laptop Sleeve',
  'Backpack',
  'Duffle',
  'Gym Bag',
  'Rucksack',
  'Tote',
  'Wallet',
]

export function QuickSearchModal({ isOpen, onClose }: QuickSearchModalProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchHit[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const { currency } = useCart()

  function handleClose() {
    setQuery('')
    onClose()
  }

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        setQuery('')
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}&limit=4&currency=${currency}`,
          { signal: controller.signal }
        )
        if (res.ok) {
          const data = await res.json()
          setResults(data.items ?? [])
        }
      } catch {
        // Ignore abort / transient error
      } finally {
        setLoading(false)
      }
    }, query.trim() ? 180 : 0)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [isOpen, query, currency])

  if (!isOpen) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (query.trim()) {
      const target = `/search?q=${encodeURIComponent(query.trim())}`
      handleClose()
      router.push(target)
    }
  }

  return (
    <div className="search-modal-backdrop" onClick={handleClose} role="dialog" aria-modal="true" aria-label="Search catalog">
      <div className="search-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Search Input Bar */}
        <form onSubmit={handleSubmit} className="search-modal-form">
          <Search size={22} strokeWidth={1.5} className="search-icon" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search full-grain leather pieces, styles, or collections..."
            className="search-modal-input"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="search-clear-btn"
              aria-label="Clear search input"
            >
              <X size={16} />
            </button>
          ) : (
            <kbd className="search-kbd-hint">ESC</kbd>
          )}
        </form>

        {/* Suggestions Bar */}
        <div className="search-modal-suggestions">
          <span style={{ fontSize: '0.75rem', opacity: 0.5, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Popular:</span>
          {SEARCH_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                handleClose()
                router.push(`/search?q=${encodeURIComponent(term)}`)
              }}
              className="suggestion-chip"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Live Storefront Search Results */}
        <div className="search-modal-results">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600, opacity: 0.6, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              {query.trim() ? `Matching Pieces (${results.length})` : 'Curated Atelier Highlights'}
              {loading && <Loader2 size={12} className="animate-spin" />}
            </span>
            {query.trim() && (
              <button
                type="button"
                onClick={() => {
                  const target = `/search?q=${encodeURIComponent(query.trim())}`
                  handleClose()
                  router.push(target)
                }}
                style={{ fontSize: '0.75rem', color: 'var(--colour-cognac)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
              >
                View all results <ArrowRight size={12} />
              </button>
            )}
          </div>

          {results.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              {results.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  onClick={handleClose}
                  className="search-result-card"
                >
                  <div style={{ position: 'relative', width: '3.75rem', height: '3.75rem', borderRadius: '2px', overflow: 'hidden', backgroundColor: 'var(--colour-parchment)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="60px"
                        style={{ objectFit: 'contain' }}
                      />
                    ) : (
                      <span style={{ fontSize: '0.5rem', letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.45, textAlign: 'center' }}>Pending</span>
                    )}
                  </div>
                  <div style={{ flexGrow: 1, minWidth: 0 }}>
                    <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '0.9375rem', fontWeight: 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.name}
                    </h4>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--colour-espresso)' }}>
                      {item.priceMinor > 0 ? formatAmount(item.priceMinor, item.currency || currency) : 'View Piece'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : !loading ? (
            <p style={{ fontSize: '0.875rem', opacity: 0.6, padding: '1rem 0' }}>
              {query.trim() ? `No matching pieces found for "${query.trim()}".` : 'Browse our handcrafted leather collection.'}
            </p>
          ) : null}
        </div>

        {/* Footer Hint */}
        <div className="search-modal-footer">
          <span>Press <strong>Enter</strong> to search &bull; <strong>ESC</strong> to exit</span>
        </div>
      </div>
    </div>
  )
}
