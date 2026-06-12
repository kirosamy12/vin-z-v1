import { useEffect, useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router'

const API = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api'

const defaultCategories = [
  { _id: '1', name: 'T-Shirts', slug: 't-shirts', icon: '👕' },
  { _id: '2', name: 'Jeans', slug: 'jeans', icon: '👖' },
  { _id: '3', name: 'Shirts', slug: 'shirts', icon: '👔' },
  { _id: '4', name: 'Shorts', slug: 'shorts', icon: '🩳' },
  { _id: '5', name: 'Dresses', slug: 'dresses', icon: '👗' },
  { _id: '6', name: 'Casual', slug: 'casual', icon: '🧥' },
  { _id: '7', name: 'Formal', slug: 'formal', icon: '🎩' },
  { _id: '8', name: 'Party', slug: 'party', icon: '🎉' },
]

interface Category { _id: string; name: string; slug: string; icon?: string }

export default function ShopDropdown() {
  const navigate = useNavigate()
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 })
  const [categories, setCategories] = useState<Category[]>(defaultCategories)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isHovered = useRef(false)

  useEffect(() => {
    fetch(`${API}/public/categories`)
      .then(r => r.json())
      .then(d => { if (d.categories?.length) setCategories(d.categories) })
      .catch(() => {})
  }, [])

  const cancelHide = useCallback(() => {
    if (hideTimer.current) { clearTimeout(hideTimer.current); hideTimer.current = null }
    isHovered.current = true
  }, [])

  const scheduleHide = useCallback(() => {
    isHovered.current = false
    hideTimer.current = setTimeout(() => {
      if (!isHovered.current) setVisible(false)
    }, 200)
  }, [])

  useEffect(() => {
    const attach = () => {
      const allDivs = Array.from(document.querySelectorAll('div'))
      let shopEl: HTMLElement | null = null

      for (const div of allDivs) {
        const p = div.querySelector('p')
        if (p?.textContent?.trim() === 'Shop' && div.className?.includes('gap-[4px]')) {
          shopEl = div as HTMLElement
          break
        }
      }

      if (!shopEl) return

      const show = () => {
        cancelHide()
        const rect = (shopEl as HTMLElement).getBoundingClientRect()
        setPosition({
          top: rect.bottom + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
        })
        setVisible(true)
      }

      ;(shopEl as HTMLElement).addEventListener('mouseenter', show)
      ;(shopEl as HTMLElement).addEventListener('mouseleave', scheduleHide)

      return () => {
        ;(shopEl as HTMLElement).removeEventListener('mouseenter', show)
        ;(shopEl as HTMLElement).removeEventListener('mouseleave', scheduleHide)
      }
    }

    const t1 = setTimeout(attach, 500)
    const t2 = setTimeout(attach, 1200)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [cancelHide, scheduleHide])

  if (!visible) return null

  return (
    <>
      {/* Invisible bridge to prevent gap between trigger and dropdown */}
      <div
        style={{
          position: 'absolute',
          top: position.top - 8,
          left: position.left - 20,
          width: 260,
          height: 16,
          zIndex: 9998,
        }}
        onMouseEnter={cancelHide}
        onMouseLeave={scheduleHide}
      />

      {/* Dropdown */}
      <div
        onMouseEnter={cancelHide}
        onMouseLeave={scheduleHide}
        style={{
          position: 'absolute',
          top: position.top + 4,
          left: position.left - 8,
          zIndex: 9999,
          background: '#fff',
          borderRadius: '16px',
          boxShadow: '0 8px 40px rgba(0,0,0,0.12)',
          border: '1px solid rgba(0,0,0,0.08)',
          padding: '8px',
          minWidth: '220px',
          animation: 'dropdownIn 0.15s ease',
        }}
      >
        <style>{`
          @keyframes dropdownIn {
            from { opacity: 0; transform: translateY(-6px); }
            to   { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        <div style={{ padding: '6px 12px 4px', fontSize: '10px', fontWeight: 700, color: '#aaa', textTransform: 'uppercase', letterSpacing: '1px' }}>
          الفئات
        </div>

        {categories.map(cat => (
          <div
            key={cat._id}
            onClick={() => { navigate(`/category?cat=${cat.slug}`); setVisible(false) }}
            style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '9px 12px', borderRadius: '10px', cursor: 'pointer',
              fontSize: '14px', color: '#333', fontFamily: 'system-ui, sans-serif',
              transition: 'background 0.1s',
            }}
            onMouseEnter={e => { cancelHide(); (e.currentTarget as HTMLElement).style.background = '#f5f5f5' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
          >
            <span style={{ fontSize: '16px' }}>{cat.icon || '🏷️'}</span>
            <span>{cat.name}</span>
          </div>
        ))}

        <div style={{ height: '1px', background: '#f0f0f0', margin: '6px 8px' }} />

        <div
          onClick={() => { navigate('/category'); setVisible(false) }}
          style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '9px 12px', borderRadius: '10px', cursor: 'pointer',
            fontSize: '14px', fontWeight: 600, color: '#111',
            fontFamily: 'system-ui, sans-serif', transition: 'background 0.1s',
          }}
          onMouseEnter={e => { cancelHide(); (e.currentTarget as HTMLElement).style.background = '#f5f5f5' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
        >
          <span>🛍️</span>
          <span>عرض كل المنتجات</span>
        </div>
      </div>
    </>
  )
}
