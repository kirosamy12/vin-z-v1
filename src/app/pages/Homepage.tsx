import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router'
import Navbar from '../components/Navbar'
import { productsApi, bannersApi, promotionsApi, type Product, type Banner, type Promotion } from '../lib/api'

// ─── Responsive hook ──────────────────────────────────────────
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  return isMobile
}

// ─── Star Rating ──────────────────────────────────────────────
function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ color: i <= Math.round(rating) ? '#FFC633' : '#e0e0e0', fontSize: '14px' }}>★</span>
      ))}
    </div>
  )
}

// ─── Product Card ─────────────────────────────────────────────
function ProductCard({ product, onClick }: { product: Product; onClick: () => void }) {
  const [hovered, setHovered] = useState(false)
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        cursor: 'pointer',
        borderRadius: '20px',
        overflow: 'hidden',
        background: '#fff',
        border: '1px solid rgba(0,0,0,0.06)',
        transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease',
        transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
        boxShadow: hovered ? '0 16px 40px rgba(0,0,0,0.1)' : '0 2px 8px rgba(0,0,0,0.04)',
      }}
    >
      <div style={{ height: '240px', background: '#f0eeed', position: 'relative', overflow: 'hidden' }}>
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease', transform: hovered ? 'scale(1.06)' : 'scale(1)' }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f0eeed, #e8e4e3)' }}>
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5">
              <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.57a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.57a2 2 0 00-1.34-2.23z" />
            </svg>
          </div>
        )}
        {discount > 0 && (
          <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(255,51,51,0.1)', color: '#f33', padding: '3px 10px', borderRadius: '62px', fontSize: '11px', fontWeight: 600 }}>
            -{discount}%
          </div>
        )}
      </div>
      <div style={{ padding: '14px 16px' }}>
        <p style={{ fontSize: '15px', fontWeight: 700, color: '#111', marginBottom: '6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {product.name}
        </p>
        {product.rating > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
            <StarRating rating={product.rating} />
            <span style={{ fontSize: '11px', color: 'rgba(0,0,0,0.5)' }}>{product.rating}/5</span>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px', fontWeight: 700, color: '#111' }}>${product.price}</span>
          {product.originalPrice && (
            <span style={{ fontSize: '13px', color: 'rgba(0,0,0,0.4)', textDecoration: 'line-through' }}>${product.originalPrice}</span>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Product Skeleton ─────────────────────────────────────────
function ProductSkeleton() {
  return (
    <div style={{ borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.06)' }}>
      <div style={{ height: '240px', background: 'linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)', backgroundSize: '800px 100%', animation: 'shimmer 1.4s infinite linear' }} />
      <div style={{ padding: '14px 16px' }}>
        <div style={{ height: '16px', background: '#f0f0f0', borderRadius: '6px', marginBottom: '8px', width: '70%' }} />
        <div style={{ height: '20px', background: '#f0f0f0', borderRadius: '6px', width: '40%' }} />
      </div>
    </div>
  )
}

// ─── Hero ─────────────────────────────────────────────────────
function HeroSection() {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [heroBanners, setHeroBanners] = useState<Banner[]>([])
  const [current, setCurrent] = useState(0)
  const [prev, setPrev] = useState<number | null>(null)
  const [animating, setAnimating] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    bannersApi.getActive('hero')
      .then(d => setHeroBanners(d.banners))
      .catch(() => {})
      .finally(() => setLoaded(true))
  }, [])

  const goTo = (next: number) => {
    if (animating || next === current) return
    setPrev(current)
    setAnimating(true)
    setCurrent(next)
    setTimeout(() => { setPrev(null); setAnimating(false) }, 600)
  }

  useEffect(() => {
    if (heroBanners.length < 2) return
    timerRef.current = setInterval(() => goTo((current + 1) % heroBanners.length), 5000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [heroBanners.length, current, animating])

  // ── Loading skeleton ──────────────────────────────────────
  if (!loaded) {
    return (
      <section style={{
        width: '100%',
        aspectRatio: isMobile ? '4/3' : '1440/580',
        maxHeight: isMobile ? '70vh' : '580px',
        background: '#f2f0f1',
        animation: 'pulse 1.5s infinite',
      }}>
        <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.6}}`}</style>
      </section>
    )
  }

  // ── Dynamic carousel ──────────────────────────────────────
  if (heroBanners.length > 0) {
    return (
      <section style={{
        position: 'relative',
        width: '100%',
        aspectRatio: isMobile ? '4/3' : '1440/580',
        maxHeight: isMobile ? '70vh' : '580px',
        overflow: 'hidden',
        background: '#111',
      }}>
        <style>{`
          @keyframes bannerIn  { from { opacity: 0; transform: scale(1.04) } to { opacity: 1; transform: scale(1) } }
          @keyframes bannerOut { from { opacity: 1; transform: scale(1)    } to { opacity: 0; transform: scale(0.97) } }
        `}</style>

        {/* Slides */}
        {heroBanners.map((banner, i) => {
          const isActive = i === current
          const isLeaving = i === prev
          if (!isActive && !isLeaving) return null
          return (
            <div key={banner._id} style={{ position: 'absolute', inset: 0 }}>
              <img src={banner.image} alt={banner.title}
                style={{
                  width: '100%', height: '100%', objectFit: 'cover',
                  objectPosition: isMobile ? 'center center' : 'center center',
                  animation: isActive ? 'bannerIn 0.6s ease forwards' : 'bannerOut 0.6s ease forwards',
                }} />
            </div>
          )
        })}

        {/* Dots + counter */}
        {heroBanners.length > 1 && (
          <div style={{
            position: 'absolute', bottom: isMobile ? '16px' : '36px',
            left: isMobile ? '16px' : '100px',
            zIndex: 2, display: 'flex', alignItems: 'center', gap: '12px',
          }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              {heroBanners.map((_, i) => (
                <button key={i} onClick={() => goTo(i)} style={{
                  width: i === current ? '24px' : '7px', height: '7px',
                  borderRadius: '4px', border: 'none',
                  background: i === current ? '#fff' : 'rgba(255,255,255,0.4)',
                  cursor: 'pointer', transition: 'all 0.35s cubic-bezier(0.4,0,0.2,1)', padding: 0,
                }} />
              ))}
            </div>
            {!isMobile && (
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', fontWeight: 500 }}>
                {current + 1} / {heroBanners.length}
              </span>
            )}
          </div>
        )}

        {/* Prev / Next arrows — desktop only */}
        {!isMobile && heroBanners.length > 1 && (
          <>
            <button onClick={() => goTo((current - 1 + heroBanners.length) % heroBanners.length)} style={{
              position: 'absolute', left: '24px', top: '50%', transform: 'translateY(-50%)',
              zIndex: 2, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
              border: 'none', borderRadius: '50%', width: '44px', height: '44px',
              color: '#fff', cursor: 'pointer', fontSize: '18px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.15s',
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.25)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.15)' }}
            >‹</button>
            <button onClick={() => goTo((current + 1) % heroBanners.length)} style={{
              position: 'absolute', right: '24px', top: '50%', transform: 'translateY(-50%)',
              zIndex: 2, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
              border: 'none', borderRadius: '50%', width: '44px', height: '44px',
              color: '#fff', cursor: 'pointer', fontSize: '18px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.15s',
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.25)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.15)' }}
            >›</button>
          </>
        )}

        {/* Progress bar */}
        {heroBanners.length > 1 && (
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', background: 'rgba(255,255,255,0.15)', zIndex: 2 }}>
            <div key={current} style={{ height: '100%', background: '#fff', animation: 'progress 5s linear forwards' }} />
          </div>
        )}
        <style>{`@keyframes progress { from { width: 0% } to { width: 100% } }`}</style>
      </section>
    )
  }

  // ── Static fallback ───────────────────────────────────────
  return (
    <section style={{
      background: '#f2f0f1',
      minHeight: isMobile ? '400px' : '500px',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <button
        onClick={() => navigate('/products')}
        style={{ background: '#111', color: '#fff', border: 'none', borderRadius: '62px', padding: isMobile ? '14px 36px' : '16px 52px', fontSize: '15px', fontWeight: 600, cursor: 'pointer', transition: 'background 0.15s' }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#333' }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#111' }}
      >
        Shop Now
      </button>
    </section>
  )
}
// ─── Brands Bar ───────────────────────────────────────────────
function BrandsBar() {
  const isMobile = useIsMobile()
  const brands = ['VERSACE', 'ZARA', 'GUCCI', 'PRADA', 'Calvin Klein']
  return (
    <div style={{
      background: '#111',
      padding: isMobile ? '20px 0' : '28px 100px',
      overflow: 'hidden',
    }}>
      {isMobile ? (
        // Scrollable row on mobile
        <div style={{ display: 'flex', gap: '32px', overflowX: 'auto', padding: '0 20px', scrollbarWidth: 'none' }}>
          {brands.map(b => (
            <span key={b} style={{ fontSize: '20px', fontWeight: 800, color: '#fff', fontFamily: 'Integral CF, sans-serif', whiteSpace: 'nowrap', flexShrink: 0 }}>{b}</span>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {brands.map(b => (
            <span key={b} style={{ fontSize: '28px', fontWeight: 800, color: '#fff', fontFamily: 'Integral CF, sans-serif' }}>{b}</span>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Products Section ─────────────────────────────────────────
function ProductsSection({ title, params }: { title: string; params: Record<string, string | number> }) {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productsApi.list({ limit: 4, ...params })
      .then(d => setProducts(d.products))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <section style={{ padding: isMobile ? '40px 20px' : '60px 100px', background: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px', gap: '16px' }}>
        <h2 style={{
          fontSize: isMobile ? '28px' : '48px', fontWeight: 800, color: '#111',
          fontFamily: 'Integral CF, sans-serif', letterSpacing: isMobile ? '-0.5px' : '-1px',
          textTransform: 'uppercase',
        }}>
          {title}
        </h2>
        <button
          onClick={() => navigate('/products')}
          style={{
            background: '#fff', color: '#111', border: '1.5px solid rgba(0,0,0,0.2)',
            borderRadius: '62px', padding: isMobile ? '10px 20px' : '13px 36px',
            fontSize: isMobile ? '13px' : '15px', fontWeight: 600,
            cursor: 'pointer', flexShrink: 0,
          }}
        >
          View All
        </button>
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
        gap: isMobile ? '12px' : '20px',
      }}>
        {loading
          ? [1, 2, 3, 4].map(i => <ProductSkeleton key={i} />)
          : products.map(p => (
            <ProductCard key={p._id} product={p} onClick={() => navigate(`/product/${p._id}`)} />
          ))
        }
      </div>
    </section>
  )
}

// ─── Promotions Section ───────────────────────────────────────
function PromotionsSection() {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [promotions, setPromotions] = useState<Promotion[]>([])

  useEffect(() => {
    promotionsApi.getActive().then(d => setPromotions(d.promotions)).catch(() => {})
  }, [])

  if (promotions.length === 0) return null

  return (
    <section style={{ padding: isMobile ? '20px 20px 0' : '40px 100px 0' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: (isMobile || promotions.length === 1) ? '1fr' : 'repeat(2, 1fr)',
        gap: '16px',
      }}>
        {promotions.map(promo => (
          <div
            key={promo._id}
            onClick={() => promo.link && navigate(promo.link)}
            style={{
              borderRadius: '20px', overflow: 'hidden', position: 'relative',
              minHeight: isMobile ? '180px' : '240px', background: '#111',
              cursor: promo.link ? 'pointer' : 'default',
              display: 'flex', alignItems: 'center',
            }}
          >
            {promo.image && (
              <img src={promo.image} alt={promo.title}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5 }} />
            )}
            <div style={{ position: 'relative', zIndex: 1, padding: isMobile ? '24px 20px' : '40px' }}>
              {promo.badge && (
                <div style={{
                  display: 'inline-block', background: promo.badgeColor || '#FF3333',
                  color: '#fff', padding: '4px 14px', borderRadius: '62px',
                  fontSize: '11px', fontWeight: 700, marginBottom: '10px', letterSpacing: '0.5px',
                }}>
                  {promo.badge}
                </div>
              )}
              <h3 style={{ fontSize: isMobile ? '22px' : '32px', fontWeight: 800, color: '#fff', fontFamily: 'Integral CF, sans-serif', marginBottom: '8px', lineHeight: 1.1 }}>
                {promo.title}
              </h3>
              {promo.description && (
                <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', marginBottom: '16px', maxWidth: '360px' }}>
                  {promo.description}
                </p>
              )}
              {promo.link && (
                <button style={{ background: '#fff', color: '#111', border: 'none', borderRadius: '62px', padding: '10px 28px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                  {promo.linkText || 'Shop Now'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// ─── Browse by Style ──────────────────────────────────────────
function BrowseByStyle() {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const styles = [
    { label: 'Casual', bg: '#f0eeed' },
    { label: 'Formal', bg: '#e8f0fe' },
    { label: 'Party', bg: '#fce8f3' },
    { label: 'Gym', bg: '#e8fce8' },
  ]
  return (
    <section style={{ padding: isMobile ? '40px 20px' : '60px 100px', background: '#f0eeed' }}>
      <h2 style={{
        fontSize: isMobile ? '28px' : '48px', fontWeight: 800, color: '#111',
        fontFamily: 'Integral CF, sans-serif', letterSpacing: '-0.5px',
        textAlign: 'center', marginBottom: '32px', textTransform: 'uppercase',
      }}>
        Browse by Dress Style
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
        {styles.map(s => (
          <div
            key={s.label}
            onClick={() => navigate('/products')}
            style={{
              background: s.bg, borderRadius: '20px',
              padding: isMobile ? '28px 20px' : '40px 48px',
              cursor: 'pointer', minHeight: isMobile ? '120px' : '180px',
              display: 'flex', alignItems: 'flex-end',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'
              ;(e.currentTarget as HTMLElement).style.boxShadow = '0 12px 32px rgba(0,0,0,0.08)'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
              ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
            }}
          >
            <p style={{ fontSize: isMobile ? '20px' : '36px', fontWeight: 800, color: '#111', fontFamily: 'Integral CF, sans-serif' }}>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

// ─── Reviews ──────────────────────────────────────────────────
const REVIEWS = [
  { name: 'Sarah M.', text: "I'm blown away by the quality and style of the clothes I received from VIN-Z. Every piece I've bought has exceeded my expectations.", rating: 5 },
  { name: 'Alex K.', text: "Finding clothes that align with my personal style used to be a challenge until I discovered VIN-Z. The range of options they offer is truly remarkable.", rating: 5 },
  { name: 'James L.', text: "As someone who's always on the lookout for unique fashion pieces, I'm thrilled to have stumbled upon VIN-Z. The selection is on-point with the latest trends.", rating: 5 },
]

function ReviewsSection() {
  const isMobile = useIsMobile()
  return (
    <section style={{ padding: isMobile ? '40px 20px' : '60px 100px', background: '#fff' }}>
      <h2 style={{
        fontSize: isMobile ? '28px' : '48px', fontWeight: 800, color: '#111',
        fontFamily: 'Integral CF, sans-serif', letterSpacing: '-0.5px',
        marginBottom: '32px', textTransform: 'uppercase',
      }}>
        Our Happy Customers
      </h2>
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
        gap: '16px',
      }}>
        {REVIEWS.map((r, i) => (
          <div key={i} style={{ border: '1px solid rgba(0,0,0,0.1)', borderRadius: '20px', padding: '24px' }}>
            <div style={{ display: 'flex', gap: '2px', marginBottom: '10px' }}>
              {[1,2,3,4,5].map(s => <span key={s} style={{ color: '#FFC633', fontSize: '14px' }}>★</span>)}
            </div>
            <p style={{ fontSize: '16px', fontWeight: 700, color: '#111', marginBottom: '10px' }}>{r.name}</p>
            <p style={{ fontSize: '13px', color: 'rgba(0,0,0,0.6)', lineHeight: '1.7' }}>"{r.text}"</p>
          </div>
        ))}
      </div>
    </section>
  )
}

// ─── Newsletter ───────────────────────────────────────────────
function Newsletter() {
  const isMobile = useIsMobile()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('error'); return
    }
    setStatus('loading')
    await new Promise(r => setTimeout(r, 800))
    setStatus('success')
    setEmail('')
  }

  return (
    <section style={{ padding: isMobile ? '0 20px 40px' : '0 100px 60px' }}>
      <div style={{
        background: '#111', borderRadius: '20px',
        padding: isMobile ? '32px 20px' : '48px 64px',
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: isMobile ? 'stretch' : 'center',
        justifyContent: 'space-between',
        gap: '28px',
      }}>
        <h2 style={{
          fontSize: isMobile ? '24px' : '36px', fontWeight: 800, color: '#fff',
          fontFamily: 'Integral CF, sans-serif', letterSpacing: '-0.5px',
          lineHeight: 1.2, textTransform: 'uppercase',
          maxWidth: isMobile ? '100%' : '400px',
        }}>
          Stay Upto Date About Our Latest Offers
        </h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: isMobile ? '100%' : '340px', flexShrink: 0 }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '15px', pointerEvents: 'none' }}>✉️</span>
            <input
              type="email" value={email}
              onChange={e => { setEmail(e.target.value); setStatus('idle') }}
              placeholder="Enter your email address"
              disabled={status === 'loading' || status === 'success'}
              style={{
                width: '100%', padding: '13px 16px 13px 44px',
                borderRadius: '62px', border: status === 'error' ? '2px solid #ff4444' : '2px solid transparent',
                fontSize: '14px', outline: 'none', boxSizing: 'border-box',
              }}
            />
          </div>
          {status === 'error' && <p style={{ fontSize: '12px', color: '#ff8888', marginLeft: '12px' }}>Please enter a valid email.</p>}
          {status === 'success' && <p style={{ fontSize: '12px', color: '#4ade80', marginLeft: '12px' }}>✓ You're subscribed!</p>}
          <button type="submit" disabled={status === 'loading' || status === 'success'} style={{
            background: status === 'success' ? '#4ade80' : '#fff', color: '#111',
            border: 'none', borderRadius: '62px', padding: '13px',
            fontSize: '14px', fontWeight: 600, cursor: status === 'loading' ? 'wait' : 'pointer',
          }}>
            {status === 'loading' ? 'Subscribing...' : status === 'success' ? '✓ Subscribed!' : 'Subscribe to Newsletter'}
          </button>
        </form>
      </div>
    </section>
  )
}

// ─── Footer ───────────────────────────────────────────────────
function Footer() {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  return (
    <footer style={{ background: '#fff', borderTop: '1px solid rgba(0,0,0,0.08)', padding: isMobile ? '40px 20px 24px' : '60px 100px 40px' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr 1fr' : '2fr 1fr 1fr 1fr',
        gap: isMobile ? '32px 20px' : '60px',
        marginBottom: '40px',
      }}>
        {/* Brand — full width on mobile */}
        <div style={{ gridColumn: isMobile ? '1 / -1' : 'auto' }}>
          <p
            onClick={() => navigate('/')}
            style={{ fontSize: '22px', fontWeight: 800, color: '#111', fontFamily: 'Integral CF, sans-serif', marginBottom: '12px', cursor: 'pointer' }}
          >
            VIN-Z
          </p>
          <p style={{ fontSize: '13px', color: 'rgba(0,0,0,0.6)', lineHeight: '1.7', maxWidth: '280px' }}>
            We have clothes that suits your style and which you're proud to wear. From women to men.
          </p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            {['𝕏', 'f', '◎', '⌥'].map((icon, i) => (
              <div key={i} style={{
                width: '34px', height: '34px', borderRadius: '50%', border: '1px solid rgba(0,0,0,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontSize: '13px',
              }}>
                {icon}
              </div>
            ))}
          </div>
        </div>

        {[
          { title: 'Company', links: ['About', 'Features', 'Works', 'Career'] },
          { title: 'Help', links: ['Customer Support', 'Delivery Details', 'Terms & Conditions', 'Privacy Policy'] },
          { title: 'FAQ', links: ['Account', 'Manage Deliveries', 'Orders', 'Payments'] },
        ].map(col => (
          <div key={col.title}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: '#111', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '16px' }}>{col.title}</p>
            {col.links.map(link => (
              <p key={link} style={{ fontSize: '13px', color: 'rgba(0,0,0,0.6)', marginBottom: '10px', cursor: 'pointer' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#111' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'rgba(0,0,0,0.6)' }}
              >
                {link}
              </p>
            ))}
          </div>
        ))}
      </div>

      <div style={{
        borderTop: '1px solid rgba(0,0,0,0.08)', paddingTop: '20px',
        display: 'flex', flexDirection: isMobile ? 'column' : 'row',
        alignItems: isMobile ? 'flex-start' : 'center',
        justifyContent: 'space-between', gap: '12px',
      }}>
        <p style={{ fontSize: '12px', color: 'rgba(0,0,0,0.5)' }}>VIN-Z © 2000-2026, All Rights Reserved</p>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['VISA', 'MC', 'PayPal', 'Apple Pay', 'G Pay'].map(p => (
            <div key={p} style={{ background: '#f5f5f5', borderRadius: '6px', padding: '4px 10px', fontSize: '11px', fontWeight: 600, color: '#555' }}>{p}</div>
          ))}
        </div>
      </div>
    </footer>
  )
}

// ─── Main ─────────────────────────────────────────────────────
export default function Homepage() {
  return (
    <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <style>{`
        @keyframes shimmer {
          0% { background-position: -800px 0 }
          100% { background-position: 800px 0 }
        }
        ::-webkit-scrollbar { display: none }
      `}</style>
      <Navbar />
      <HeroSection />
      <BrandsBar />
      <PromotionsSection />
      <ProductsSection title="New Arrivals" params={{ sort: '-createdAt' }} />
      <div style={{ height: '1px', background: 'rgba(0,0,0,0.08)', margin: '0 20px' }} />
      <ProductsSection title="Top Selling" params={{ sort: '-sold' }} />
      <BrowseByStyle />
      <ReviewsSection />
      <Newsletter />
      <Footer />
    </div>
  )
}
