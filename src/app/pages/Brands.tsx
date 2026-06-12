import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import Navbar from '../components/Navbar'
import { bannersApi, type Banner } from '../lib/api'

const API = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api'

interface Brand {
  _id: string
  name: string
  description: string
  logo: string
  products: number
  status: string
}

function useIsMobile() {
  const [m, setM] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const h = () => setM(window.innerWidth < 768)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])
  return m
}

// ─── Brand Logo / Avatar ──────────────────────────────────────
function BrandAvatar({ brand, size = 80 }: { brand: Brand; size?: number }) {
  const [err, setErr] = useState(false)
  const initials = brand.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  if (brand.logo && !err) {
    return (
      <img
        src={brand.logo}
        alt={brand.name}
        onError={() => setErr(true)}
        style={{ width: size, height: size, objectFit: 'contain', borderRadius: '12px' }}
      />
    )
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: '12px',
      background: 'linear-gradient(135deg, #111 0%, #444 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontSize: size * 0.3, fontWeight: 800,
      fontFamily: 'Integral CF, sans-serif', letterSpacing: '-1px',
    }}>
      {initials}
    </div>
  )
}

// ─── Hero Banner ──────────────────────────────────────────────
function HeroBanner({ isMobile }: { isMobile: boolean }) {
  const [banner, setBanner] = useState<Banner | null>(null)

  useEffect(() => {
    bannersApi.getActive('promo')
      .then(d => setBanner(d.banners[0] ?? null))
      .catch(() => {})
  }, [])

  return (
    <section style={{
      position: 'relative',
      height: isMobile ? '280px' : '420px',
      background: '#111',
      overflow: 'hidden',
    }}>
      {/* Background image */}
      {banner?.image && (
        <img
          src={banner.image}
          alt=""
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }}
        />
      )}

      {/* Gradient */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 100%)' }} />

      {/* Decorative grid */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.07,
        backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      {/* Content */}
      <div style={{
        position: 'relative', zIndex: 1,
        height: '100%',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: isMobile ? '0 24px' : '0 100px',
        textAlign: 'center',
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)',
          borderRadius: '62px', padding: '6px 18px', marginBottom: '20px',
          border: '1px solid rgba(255,255,255,0.15)',
        }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fff', display: 'block' }} />
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.9)', letterSpacing: '1px', textTransform: 'uppercase' }}>
            Our Brands
          </span>
        </div>

        <h1 style={{
          fontSize: isMobile ? '36px' : '64px',
          fontWeight: 800, color: '#fff',
          fontFamily: 'Integral CF, sans-serif',
          letterSpacing: isMobile ? '-1px' : '-2px',
          lineHeight: 1.0, marginBottom: '16px',
        }}>
          {banner?.title || 'BRANDS THAT DEFINE STYLE'}
        </h1>

        <p style={{
          fontSize: isMobile ? '14px' : '16px',
          color: 'rgba(255,255,255,0.65)',
          maxWidth: '520px',
          lineHeight: 1.7,
        }}>
          {banner?.subtitle || 'Discover our curated collection of world-class fashion brands, each bringing their unique identity and craftsmanship.'}
        </p>
      </div>
    </section>
  )
}

// ─── Skeleton Card ────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div style={{ borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.06)', padding: '28px' }}>
      <style>{`@keyframes shimmer{0%{background-position:-400px 0}100%{background-position:400px 0}}`}</style>
      {[80, '60%', '80%', '40%'].map((w, i) => (
        <div key={i} style={{
          height: i === 0 ? 80 : 14,
          width: i === 0 ? 80 : w,
          borderRadius: i === 0 ? 12 : 6,
          marginBottom: i === 0 ? 16 : 10,
          background: 'linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)',
          backgroundSize: '400px 100%',
          animation: 'shimmer 1.4s infinite linear',
        }} />
      ))}
    </div>
  )
}

// ─── Brand Card ───────────────────────────────────────────────
function BrandCard({ brand, onClick, isMobile }: { brand: Brand; onClick: () => void; isMobile: boolean }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        border: `1px solid ${hovered ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.07)'}`,
        borderRadius: '20px',
        padding: isMobile ? '20px' : '28px',
        cursor: 'pointer',
        background: '#fff',
        display: 'flex', flexDirection: 'column', gap: '16px',
        transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease, border-color 0.2s',
        transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
        boxShadow: hovered ? '0 20px 48px rgba(0,0,0,0.1)' : '0 2px 8px rgba(0,0,0,0.03)',
      }}
    >
      {/* Top: logo + name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{
          width: 64, height: 64, borderRadius: '14px',
          background: '#f7f7f7', display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, overflow: 'hidden',
          border: '1px solid rgba(0,0,0,0.06)',
        }}>
          <BrandAvatar brand={brand} size={52} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{
            fontSize: isMobile ? '16px' : '18px', fontWeight: 800, color: '#111',
            fontFamily: 'Integral CF, sans-serif', letterSpacing: '-0.3px',
            marginBottom: '4px',
          }}>
            {brand.name}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{
              display: 'inline-block', width: '6px', height: '6px',
              borderRadius: '50%', background: '#22c55e', flexShrink: 0,
            }} />
            <span style={{ fontSize: '12px', color: '#22c55e', fontWeight: 600 }}>Active</span>
          </div>
        </div>
      </div>

      {/* Description */}
      <p style={{
        fontSize: '13px', color: 'rgba(0,0,0,0.5)', lineHeight: 1.65,
        overflow: 'hidden', display: '-webkit-box',
        WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as any,
        minHeight: '40px',
      }}>
        {brand.description || 'Premium fashion brand with unique identity and craftsmanship.'}
      </p>

      {/* Divider */}
      <div style={{ height: '1px', background: 'rgba(0,0,0,0.06)' }} />

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '22px', fontWeight: 800, color: '#111', lineHeight: 1 }}>
            {brand.products ?? 0}
          </p>
          <p style={{ fontSize: '11px', color: '#aaa', marginTop: '2px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Products
          </p>
        </div>
        <button
          onClick={e => { e.stopPropagation(); onClick() }}
          style={{
            background: hovered ? '#111' : '#f5f5f5',
            color: hovered ? '#fff' : '#111',
            border: 'none', borderRadius: '62px',
            padding: '9px 22px', fontSize: '13px', fontWeight: 600,
            cursor: 'pointer', transition: 'all 0.2s',
          }}
        >
          Shop Now →
        </button>
      </div>
    </div>
  )
}

// ─── Featured Brand (large card) ─────────────────────────────
function FeaturedBrandCard({ brand, onClick, isMobile }: { brand: Brand; onClick: () => void; isMobile: boolean }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: '24px', overflow: 'hidden', cursor: 'pointer',
        background: 'linear-gradient(135deg, #111 0%, #2d2d2d 100%)',
        padding: isMobile ? '28px 24px' : '40px 48px',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', gap: '24px',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        transform: hovered ? 'scale(1.01)' : 'scale(1)',
        boxShadow: hovered ? '0 24px 64px rgba(0,0,0,0.2)' : '0 8px 32px rgba(0,0,0,0.1)',
        flexDirection: isMobile ? 'column' : 'row',
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          background: 'rgba(255,255,255,0.1)', borderRadius: '62px',
          padding: '4px 12px', marginBottom: '16px',
        }}>
          <span style={{ fontSize: '10px', fontWeight: 700, color: '#fff', letterSpacing: '1px', textTransform: 'uppercase' }}>
            ★ Featured Brand
          </span>
        </div>
        <h3 style={{
          fontSize: isMobile ? '28px' : '40px', fontWeight: 800, color: '#fff',
          fontFamily: 'Integral CF, sans-serif', letterSpacing: '-1px',
          marginBottom: '10px',
        }}>
          {brand.name}
        </h3>
        <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', marginBottom: '24px', maxWidth: '360px', lineHeight: 1.6 }}>
          {brand.description || 'Premium fashion brand with unique identity.'}
        </p>
        <div style={{ display: 'flex', gap: '32px' }}>
          <div>
            <p style={{ fontSize: '28px', fontWeight: 800, color: '#fff' }}>{brand.products ?? 0}</p>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Products</p>
          </div>
        </div>
      </div>
      <div style={{
        width: isMobile ? '100%' : '160px', height: '160px', borderRadius: '20px',
        background: 'rgba(255,255,255,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <BrandAvatar brand={brand} size={100} />
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────
export default function Brands() {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const [brands, setBrands] = useState<Brand[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${API}/public/brands`)
      .then(r => r.json())
      .then(d => { if (d.brands !== undefined) setBrands(d.brands) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = brands.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.description?.toLowerCase().includes(search.toLowerCase())
  )

  // Split featured (most products) from rest
  const sorted = [...filtered].sort((a, b) => (b.products ?? 0) - (a.products ?? 0))
  const featured = sorted[0]
  const rest = sorted.slice(1)

  const goTo = (brand: Brand) => navigate(`/products?brand=${brand._id}`)

  return (
    <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px) } to { opacity:1; transform:translateY(0) } }
        @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
      `}</style>

      <Navbar />
      <HeroBanner isMobile={isMobile} />

      {/* Search bar */}
      <div style={{
        padding: isMobile ? '24px 20px 0' : '48px 100px 0',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', gap: '16px',
        flexWrap: 'wrap',
      }}>
        <div>
          <h2 style={{
            fontSize: isMobile ? '22px' : '32px', fontWeight: 800, color: '#111',
            fontFamily: 'Integral CF, sans-serif',
          }}>
            {search ? `Results for "${search}"` : 'All Brands'}
          </h2>
          <p style={{ fontSize: '13px', color: '#aaa', marginTop: '4px' }}>
            {loading ? '...' : `${filtered.length} brand${filtered.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <div style={{ position: 'relative', width: isMobile ? '100%' : '280px' }}>
          <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search brands..."
            style={{
              width: '100%', boxSizing: 'border-box',
              border: '1.5px solid rgba(0,0,0,0.1)', borderRadius: '62px',
              padding: '11px 16px 11px 42px',
              fontSize: '14px', outline: 'none', background: '#fff',
              transition: 'border-color 0.15s',
            }}
            onFocus={e => { (e.target as HTMLInputElement).style.borderColor = '#111' }}
            onBlur={e => { (e.target as HTMLInputElement).style.borderColor = 'rgba(0,0,0,0.1)' }}
          />
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: isMobile ? '24px 20px 60px' : '40px 100px 80px' }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3,1fr)', gap: '20px' }}>
            {[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <svg width="80" height="80" viewBox="0 0 80 80" fill="none" style={{ margin: '0 auto 16px', display: 'block', opacity: 0.2 }}>
              <circle cx="40" cy="40" r="36" stroke="#111" strokeWidth="2"/>
              <path d="M26 54s4-8 14-8 14 8 14 8" stroke="#111" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="30" cy="34" r="4" fill="#111"/>
              <circle cx="50" cy="34" r="4" fill="#111"/>
            </svg>
            <p style={{ fontSize: '18px', fontWeight: 700, color: '#aaa' }}>No brands found</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', animation: 'fadeUp 0.4s ease' }}>
            {/* Featured */}
            {featured && !search && (
              <FeaturedBrandCard brand={featured} onClick={() => goTo(featured)} isMobile={isMobile} />
            )}

            {/* Grid */}
            {rest.length > 0 && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : 'repeat(3,1fr)',
                gap: isMobile ? '14px' : '20px',
              }}>
                {(search ? filtered : rest).map(brand => (
                  <BrandCard key={brand._id} brand={brand} onClick={() => goTo(brand)} isMobile={isMobile} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div style={{
        background: '#f7f7f7',
        padding: isMobile ? '48px 24px' : '80px 100px',
        textAlign: 'center',
        borderTop: '1px solid rgba(0,0,0,0.06)',
      }}>
        <p style={{
          fontSize: isMobile ? '13px' : '14px', color: '#aaa',
          textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '16px', fontWeight: 600,
        }}>
          Are you a brand?
        </p>
        <h2 style={{
          fontSize: isMobile ? '28px' : '40px', fontWeight: 800, color: '#111',
          fontFamily: 'Integral CF, sans-serif', letterSpacing: '-1px', marginBottom: '16px',
        }}>
          JOIN OUR PLATFORM
        </h2>
        <p style={{ fontSize: '15px', color: 'rgba(0,0,0,0.5)', maxWidth: '440px', margin: '0 auto 32px', lineHeight: 1.7 }}>
          Partner with VIN-Z to reach thousands of fashion-forward customers and grow your brand.
        </p>
        <button
          onClick={() => navigate('/signin')}
          style={{
            background: '#111', color: '#fff', border: 'none', borderRadius: '62px',
            padding: '14px 40px', fontSize: '15px', fontWeight: 600, cursor: 'pointer',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#333' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#111' }}
        >
          Get Started →
        </button>
      </div>
    </div>
  )
}
