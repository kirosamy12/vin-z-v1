import { useEffect, useState, useCallback } from 'react'
import { useLocation } from 'react-router'

// ─── Scroll Progress Bar ────────────────────────────────────
function ScrollProgressBar() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0)
    }
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <div className="fixed top-0 left-0 right-0 z-[200] h-[2px] bg-transparent pointer-events-none">
      <div
        className="h-full bg-black transition-none"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

// ─── Back to Top Button ─────────────────────────────────────
function BackToTopButton() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 400)
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      style={{
        position: 'fixed',
        bottom: '32px',
        right: '32px',
        zIndex: 200,
        width: '44px',
        height: '44px',
        borderRadius: '50%',
        background: '#111',
        color: '#fff',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.9)',
        transition: 'opacity 0.25s ease, transform 0.25s ease',
        pointerEvents: visible ? 'auto' : 'none',
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 12V4M4 8l4-4 4 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

// ─── Toast System ───────────────────────────────────────────
interface Toast { id: number; message: string; icon?: string }

let toastId = 0
const toastListeners: ((t: Toast) => void)[] = []

export function showToast(message: string, icon = '✓') {
  const toast: Toast = { id: ++toastId, message, icon }
  toastListeners.forEach(fn => fn(toast))
}

function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    const handler = (t: Toast) => {
      setToasts(prev => [...prev, t])
      setTimeout(() => {
        setToasts(prev => prev.filter(x => x.id !== t.id))
      }, 3000)
    }
    toastListeners.push(handler)
    return () => {
      const i = toastListeners.indexOf(handler)
      if (i > -1) toastListeners.splice(i, 1)
    }
  }, [])

  return (
    <div style={{ position: 'fixed', bottom: '88px', right: '32px', zIndex: 300, display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {toasts.map(t => (
        <div
          key={t.id}
          style={{
            background: '#111',
            color: '#fff',
            padding: '12px 18px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            animation: 'toastIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ fontSize: '16px' }}>{t.icon}</span>
          {t.message}
        </div>
      ))}
    </div>
  )
}

// ─── Scroll Reveal ──────────────────────────────────────────
function useScrollReveal() {
  const location = useLocation()

  const applyReveal = useCallback(() => {
    // Target product cards and section headings
    const selectors = [
      'div[class*="bg-[#f0eeed]"][class*="rounded-[20px]"]',
      'div[class*="bg-[#f0f0f0]"][class*="rounded-[20px]"]',
      'div[class*="bg-white"][class*="overflow-clip"][class*="rounded-[20px]"]',
    ]

    selectors.forEach(sel => {
      try {
        document.querySelectorAll(sel).forEach((el, i) => {
          const elem = el as HTMLElement
          if (elem.dataset.revealed) return
          elem.dataset.revealed = 'pending'
          elem.style.opacity = '0'
          elem.style.transform = 'translateY(24px)'
          elem.style.transition = `opacity 0.5s ease ${i * 60}ms, transform 0.5s ease ${i * 60}ms`

          const observer = new IntersectionObserver(
            ([entry]) => {
              if (entry.isIntersecting) {
                elem.style.opacity = '1'
                elem.style.transform = 'translateY(0)'
                elem.dataset.revealed = 'true'
                observer.disconnect()
              }
            },
            { threshold: 0.1 }
          )
          observer.observe(elem)
        })
      } catch (_) { /* ignore invalid selectors */ }
    })
  }, [])

  useEffect(() => {
    // Wait for page to render
    const timer = setTimeout(applyReveal, 200)
    return () => clearTimeout(timer)
  }, [location.pathname, applyReveal])
}

// ─── Toast injection into page buttons ─────────────────────
function useToastInjection() {
  const location = useLocation()

  useEffect(() => {
    const timer = setTimeout(() => {
      document.querySelectorAll('*').forEach((el) => {
        const text = el.textContent?.trim()
        const tag = el.tagName

        if (text === 'Add to Cart' && tag === 'P') {
          const btn = el.closest('div') as HTMLElement
          if (btn && !btn.dataset.toastInjected) {
            btn.dataset.toastInjected = 'true'
            const original = btn.onclick
            btn.onclick = (e) => {
              showToast('تمت الإضافة للسلة', '🛍️')
              if (original) original.call(btn, e)
            }
          }
        }

        if (text === 'Shop Now' && tag === 'P') {
          const btn = el.closest('div') as HTMLElement
          if (btn && !btn.dataset.toastInjected) {
            btn.dataset.toastInjected = 'true'
            const original = btn.onclick
            btn.onclick = (e) => {
              showToast('جاري الانتقال للمتجر...', '🛒')
              if (original) original.call(btn, e)
            }
          }
        }

        if ((text === 'Go to Checkout') && tag === 'P') {
          const btn = el.closest('div') as HTMLElement
          if (btn && !btn.dataset.toastInjected) {
            btn.dataset.toastInjected = 'true'
            const original = btn.onclick
            btn.onclick = (e) => {
              showToast('جاري الانتقال للدفع...', '💳')
              if (original) original.call(btn, e)
            }
          }
        }
      })
    }, 300)
    return () => clearTimeout(timer)
  }, [location.pathname])
}

// ─── Main export ────────────────────────────────────────────
export default function UIEnhancements() {
  useScrollReveal()
  useToastInjection()

  return (
    <>
      <ScrollProgressBar />
      <BackToTopButton />
      <ToastContainer />
    </>
  )
}
