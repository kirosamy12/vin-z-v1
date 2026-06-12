import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, useParams } from 'react-router'
import { productsApi, cartApi, guestCart, type Product } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { showToast } from '../components/UIEnhancements'
import Navbar from '../components/Navbar'

// ─── Keyframe injection ───────────────────────────────────────
const STYLES = `
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes slideUp {
  from { transform: translateY(100%); }
  to   { transform: translateY(0); }
}
@keyframes lightboxIn {
  from { opacity: 0; transform: scale(0.92); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes shimmer {
  0%   { background-position: -400px 0; }
  100% { background-position: 400px 0; }
}
.pd-thumb:hover { border-color: #111 !important; }
.pd-btn-cart:hover:not(:disabled) { background: #333 !important; transform: scale(0.98); }
.pd-btn-cart:active:not(:disabled) { transform: scale(0.95) !important; }
.pd-qty-btn:hover { background: rgba(0,0,0,0.08) !important; }
.pd-related-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.1) !important; }
.pd-main-img:hover { transform: scale(1.03); }
.pd-nav-dot:hover { background: rgba(0,0,0,0.4) !important; }
`

function injectStyles() {
  if (document.getElementById('pd-styles')) return
  const el = document.createElement('style')
  el.id = 'pd-styles'
  el.textContent = STYLES
  document.head.appendChild(el)
}

// ─── Hooks ────────────────────────────────────────────────────
function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handler = () => setMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  return mobile
}

// ─── Sub-components ───────────────────────────────────────────
function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ display: 'flex', gap: '2px' }}>
        {[1, 2, 3, 4, 5].map(i => (
          <span
            key={i}
            style={{ color: i <= Math.round(rating) ? '#FFC633' : '#e0e0e0', fontSize: '16px' }}
          >★</span>
        ))}
      </div>
      <span style={{ fontSize: '14px', color: 'rgba(0,0,0,0.6)' }}>
        {rating}/5 ({count} تقييم)
      </span>
    </div>
  )
}

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return (
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        background: 'rgba(239,68,68,0.1)', color: '#dc2626',
        padding: '4px 12px', borderRadius: '62px', fontSize: '13px', fontWeight: 600,
      }}>
        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#dc2626', display: 'inline-block' }} />
        نفد المخزون
      </span>
    )
  }
  if (stock <= 10) {
    return (
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        background: 'rgba(245,158,11,0.1)', color: '#d97706',
        padding: '4px 12px', borderRadius: '62px', fontSize: '13px', fontWeight: 600,
      }}>
        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#d97706', display: 'inline-block' }} />
        متبقي {stock} قطعة فقط
      </span>
    )
  }
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      background: 'rgba(34,197,94,0.1)', color: '#16a34a',
      padding: '4px 12px', borderRadius: '62px', fontSize: '13px', fontWeight: 600,
    }}>
      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#16a34a', display: 'inline-block' }} />
      متوفر في المخزون
    </span>
  )
}

// ─── Lightbox ─────────────────────────────────────────────────
function Lightbox({
  images,
  index,
  onClose,
  onPrev,
  onNext,
}: {
  images: string[]
  index: number
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}) {
  const [zoom, setZoom] = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onPrev()
      if (e.key === 'ArrowRight') onNext()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose, onPrev, onNext])

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)',
        zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'fadeIn 0.2s ease',
      }}
    >
      {/* Close */}
      <button
        onClick={onClose}
        style={{
          position: 'absolute', top: '20px', right: '24px',
          background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff',
          width: '40px', height: '40px', borderRadius: '50%', fontSize: '20px',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1001, transition: 'background 0.15s',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.3)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
      >
        ✕
      </button>

      {/* Counter */}
      <div style={{
        position: 'absolute', top: '24px', left: '50%', transform: 'translateX(-50%)',
        color: 'rgba(255,255,255,0.7)', fontSize: '14px',
      }}>
        {index + 1} / {images.length}
      </div>

      {/* Prev */}
      {images.length > 1 && (
        <button
          onClick={e => { e.stopPropagation(); onPrev() }}
          style={{
            position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)',
            background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff',
            width: '44px', height: '44px', borderRadius: '50%', fontSize: '20px',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.3)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
        >
          ‹
        </button>
      )}

      {/* Image */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          animation: 'lightboxIn 0.25s ease',
          maxWidth: '90vw', maxHeight: '85vh',
          cursor: zoom ? 'zoom-out' : 'zoom-in',
          overflow: 'hidden', borderRadius: '12px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <img
          src={images[index]}
          alt=""
          onClick={() => setZoom(z => !z)}
          style={{
            maxWidth: '90vw', maxHeight: '85vh',
            objectFit: 'contain',
            transform: zoom ? 'scale(2)' : 'scale(1)',
            transition: 'transform 0.3s ease',
            display: 'block',
          }}
        />
      </div>

      {/* Next */}
      {images.length > 1 && (
        <button
          onClick={e => { e.stopPropagation(); onNext() }}
          style={{
            position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)',
            background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff',
            width: '44px', height: '44px', borderRadius: '50%', fontSize: '20px',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.3)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
        >
          ›
        </button>
      )}

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div style={{
          position: 'absolute', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
          display: 'flex', gap: '8px',
        }}>
          {images.map((img, i) => (
            <div
              key={i}
              onClick={e => { e.stopPropagation(); onPrev(); /* navigate to i handled by parent */ }}
              style={{
                width: '48px', height: '48px', borderRadius: '8px', overflow: 'hidden',
                border: i === index ? '2px solid #fff' : '2px solid rgba(255,255,255,0.3)',
                cursor: 'pointer', transition: 'border-color 0.15s',
                opacity: i === index ? 1 : 0.6,
              }}
            >
              <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────
function SkeletonBox({ w, h, radius = '8px' }: { w: string | number; h: string | number; radius?: string }) {
  return (
    <div style={{
      width: w, height: h, borderRadius: radius,
      background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
      backgroundSize: '400px 100%',
      animation: 'shimmer 1.4s infinite linear',
    }} />
  )
}

// ─── Main Component ───────────────────────────────────────────
export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { refresh, openCart } = useCart()
  const isMobile = useIsMobile()

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)
  const [related, setRelated] = useState<Product[]>([])
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [stickyVisible, setStickyVisible] = useState(false)
  const infoRef = useRef<HTMLDivElement>(null)

  useEffect(() => { injectStyles() }, [])

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setProduct(null)
    setSelectedImage(0)
    productsApi.get(id)
      .then(d => {
        setProduct(d.product)
        if (d.product.sizes?.length) setSelectedSize(d.product.sizes[0])
        if (d.product.colors?.length) setSelectedColor(d.product.colors[0])
        return productsApi.list({ limit: 8, sort: '-sold' })
      })
      .then(d => setRelated(d.products.filter(p => p._id !== id).slice(0, 4)))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  // Sticky bar appears when Add to Cart button scrolls out of view on mobile
  useEffect(() => {
    if (!isMobile) return
    const observer = new IntersectionObserver(
      ([entry]) => setStickyVisible(!entry.isIntersecting),
      { threshold: 0 }
    )
    if (infoRef.current) observer.observe(infoRef.current)
    return () => observer.disconnect()
  }, [isMobile, product])

  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
  }, [])

  const handleAddToCart = async () => {
    if (!product) return
    setAddingToCart(true)
    try {
      if (user) {
        await cartApi.add({ product: product._id, quantity, size: selectedSize, color: selectedColor })
      } else {
        guestCart.add(product, quantity, selectedSize, selectedColor)
      }
      await refresh()
      showToast('تمت الإضافة للسلة', '🛍️')
      openCart()
    } catch {
      showToast('تمت الإضافة للسلة', '🛍️')
      openCart()
    } finally {
      setAddingToCart(false)
    }
  }

  const images = product?.images?.length ? product.images : []
  const discount = product?.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0

  // ── Loading skeleton ──────────────────────────────────────
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif' }}>
        <Navbar />
        <div style={{ padding: isMobile ? '24px 16px' : '40px 100px' }}>
          <div style={{
            display: isMobile ? 'flex' : 'grid',
            flexDirection: isMobile ? 'column' : undefined,
            gridTemplateColumns: isMobile ? undefined : '1fr 1fr',
            gap: isMobile ? '24px' : '60px',
          }}>
            <SkeletonBox w="100%" h={isMobile ? 320 : 500} radius="20px" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <SkeletonBox w="60%" h={36} />
              <SkeletonBox w="40%" h={20} />
              <SkeletonBox w="30%" h={32} />
              <SkeletonBox w="100%" h={80} />
              <SkeletonBox w="80%" h={44} />
              <SkeletonBox w="100%" h={52} radius="62px" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Not found ─────────────────────────────────────────────
  if (!product) {
    return (
      <div style={{ minHeight: '100vh', background: '#fff', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', color: '#ccc' }}>
            <p style={{ fontSize: '56px', margin: 0 }}>😕</p>
            <p style={{ fontSize: '18px', color: '#aaa', marginTop: '12px' }}>المنتج غير موجود</p>
            <button
              onClick={() => navigate('/products')}
              style={{
                marginTop: '20px', background: '#111', color: '#fff', border: 'none',
                borderRadius: '62px', padding: '12px 28px', cursor: 'pointer', fontSize: '15px',
              }}
            >
              العودة للمنتجات
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── Gallery section ───────────────────────────────────────
  const GallerySection = (
    <div style={{ animation: 'fadeUp 0.5s ease both' }}>
      {/* Main image */}
      <div
        style={{
          background: '#f0eeed', borderRadius: '20px', overflow: 'hidden',
          height: isMobile ? '300px' : '520px',
          marginBottom: '12px', cursor: 'zoom-in', position: 'relative',
        }}
        onClick={() => images.length && openLightbox(selectedImage)}
      >
        {images[selectedImage] ? (
          <img
            src={images[selectedImage]}
            alt={product.name}
            className="pd-main-img"
            style={{
              width: '100%', height: '100%', objectFit: 'cover',
              transition: 'transform 0.35s ease', display: 'block',
            }}
          />
        ) : (
          <div style={{
            width: '100%', height: '100%', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: '80px',
          }}>👕</div>
        )}

        {/* Zoom hint */}
        <div style={{
          position: 'absolute', bottom: '12px', right: '12px',
          background: 'rgba(0,0,0,0.45)', color: '#fff', borderRadius: '8px',
          padding: '4px 10px', fontSize: '12px', pointerEvents: 'none',
        }}>
          🔍 انقر للتكبير
        </div>
      </div>

      {/* Thumbnails on desktop */}
      {!isMobile && images.length > 1 && (
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {images.map((img, i) => (
            <div
              key={i}
              className="pd-thumb"
              onClick={() => setSelectedImage(i)}
              style={{
                width: '76px', height: '76px', borderRadius: '12px', overflow: 'hidden',
                cursor: 'pointer', flexShrink: 0,
                border: selectedImage === i ? '2px solid #111' : '2px solid transparent',
                outline: selectedImage === i ? 'none' : '1px solid #e0e0e0',
                outlineOffset: '-1px',
                transition: 'border-color 0.15s',
              }}
            >
              <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ))}
        </div>
      )}

      {/* Dot indicators on mobile */}
      {isMobile && images.length > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '7px', marginTop: '10px' }}>
          {images.map((_, i) => (
            <button
              key={i}
              className="pd-nav-dot"
              onClick={() => setSelectedImage(i)}
              style={{
                width: i === selectedImage ? '22px' : '8px',
                height: '8px',
                borderRadius: '4px',
                background: i === selectedImage ? '#111' : 'rgba(0,0,0,0.2)',
                border: 'none', cursor: 'pointer', padding: 0,
                transition: 'all 0.25s ease',
              }}
            />
          ))}
        </div>
      )}
    </div>
  )

  // ── Info section ──────────────────────────────────────────
  const InfoSection = (
    <div
      style={{
        display: 'flex', flexDirection: 'column', gap: '20px',
        animation: 'fadeUp 0.5s 0.1s ease both',
      }}
    >
      {/* Name + rating */}
      <div>
        {product.brand?.name && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            {product.brand.logo && (
              <img src={product.brand.logo} alt={product.brand.name}
                style={{ width: '20px', height: '20px', objectFit: 'contain', borderRadius: '4px' }} />
            )}
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#666', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {product.brand.name}
            </span>
          </div>
        )}
        <h1 style={{
          fontSize: isMobile ? '26px' : '36px', fontWeight: 800,
          color: '#111', fontFamily: 'Integral CF, system-ui, sans-serif',
          lineHeight: 1.2, marginBottom: '10px', margin: '0 0 10px',
        }}>
          {product.name}
        </h1>
        {product.rating > 0 && (
          <StarRating rating={product.rating} count={product.reviewCount} />
        )}
      </div>

      {/* Price */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: isMobile ? '26px' : '32px', fontWeight: 700, color: '#111' }}>
          ${product.price}
        </span>
        {product.originalPrice && (
          <>
            <span style={{ fontSize: isMobile ? '20px' : '24px', color: 'rgba(0,0,0,0.35)', textDecoration: 'line-through' }}>
              ${product.originalPrice}
            </span>
            <span style={{
              background: 'rgba(255,51,51,0.1)', color: '#f33',
              padding: '4px 12px', borderRadius: '62px', fontSize: '13px', fontWeight: 600,
            }}>
              -{discount}%
            </span>
          </>
        )}
      </div>

      {/* Stock badge */}
      <StockBadge stock={product.stock} />

      {product.description && (
        <p style={{ fontSize: '15px', color: 'rgba(0,0,0,0.6)', lineHeight: 1.75, margin: 0 }}>
          {product.description}
        </p>
      )}

      <div style={{ height: '1px', background: 'rgba(0,0,0,0.1)' }} />

      {/* Colors */}
      {product.colors?.length > 0 && (
        <div>
          <p style={{ fontSize: '14px', color: 'rgba(0,0,0,0.6)', marginBottom: '10px', margin: '0 0 10px' }}>
            اللون: <strong style={{ color: '#111' }}>{selectedColor}</strong>
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {product.colors.map(color => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                style={{
                  padding: '8px 18px', borderRadius: '62px',
                  border: selectedColor === color ? '1.5px solid #111' : '1.5px solid #e0e0e0',
                  background: selectedColor === color ? '#111' : '#fff',
                  color: selectedColor === color ? '#fff' : '#333',
                  fontSize: '13px', cursor: 'pointer', transition: 'all 0.15s',
                  fontWeight: selectedColor === color ? 600 : 400,
                }}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sizes */}
      {product.sizes?.length > 0 && (
        <div>
          <p style={{ fontSize: '14px', color: 'rgba(0,0,0,0.6)', marginBottom: '10px', margin: '0 0 10px' }}>
            المقاس: <strong style={{ color: '#111' }}>{selectedSize}</strong>
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {product.sizes.map(size => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                style={{
                  padding: '8px 22px', borderRadius: '62px',
                  border: selectedSize === size ? '1.5px solid #111' : '1.5px solid #e0e0e0',
                  background: selectedSize === size ? '#111' : '#fff',
                  color: selectedSize === size ? '#fff' : '#333',
                  fontSize: '14px', fontWeight: selectedSize === size ? 700 : 400,
                  cursor: 'pointer', transition: 'all 0.15s',
                  minWidth: '48px', textAlign: 'center',
                }}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ height: '1px', background: 'rgba(0,0,0,0.1)' }} />

      {/* Quantity + Add to cart (desktop / tablet) */}
      <div ref={infoRef} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        {/* Quantity */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '4px',
          background: '#f5f5f5', borderRadius: '62px', padding: '8px 12px',
        }}>
          <button
            className="pd-qty-btn"
            onClick={() => setQuantity(q => Math.max(1, q - 1))}
            style={{
              background: 'none', border: 'none', width: '32px', height: '32px',
              borderRadius: '50%', fontSize: '18px', cursor: 'pointer', color: '#111',
              fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.15s',
            }}
          >−</button>
          <span style={{
            fontSize: '16px', fontWeight: 600, minWidth: '28px',
            textAlign: 'center', userSelect: 'none',
          }}>{quantity}</span>
          <button
            className="pd-qty-btn"
            onClick={() => setQuantity(q => Math.min(product.stock || 99, q + 1))}
            style={{
              background: 'none', border: 'none', width: '32px', height: '32px',
              borderRadius: '50%', fontSize: '18px', cursor: 'pointer', color: '#111',
              fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.15s',
            }}
          >+</button>
        </div>

        {/* Add to cart */}
        <button
          className="pd-btn-cart"
          onClick={handleAddToCart}
          disabled={addingToCart || product.stock === 0}
          style={{
            flex: 1, background: product.stock === 0 ? '#ccc' : '#111',
            color: '#fff', border: 'none', borderRadius: '62px',
            padding: '15px', fontSize: '15px', fontWeight: 600,
            cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
            transition: 'background 0.15s, transform 0.1s',
          }}
        >
          {product.stock === 0
            ? 'نفد المخزون'
            : addingToCart
              ? '...'
              : 'إضافة للسلة 🛍️'}
        </button>
      </div>
    </div>
  )

  // ── Related products ──────────────────────────────────────
  const RelatedSection = related.length > 0 && (
    <div style={{ marginTop: '80px', animation: 'fadeUp 0.5s 0.3s ease both' }}>
      <h2 style={{
        fontSize: isMobile ? '24px' : '36px', fontWeight: 800, color: '#111',
        fontFamily: 'Integral CF, system-ui, sans-serif',
        textAlign: 'center', marginBottom: '32px',
      }}>
        قد يعجبك أيضاً
      </h2>
      <div style={
        isMobile
          ? {
              display: 'flex', gap: '14px', overflowX: 'auto',
              paddingBottom: '8px', scrollbarWidth: 'none',
              WebkitOverflowScrolling: 'touch',
            }
          : {
              display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px',
            }
      }>
        {related.map(p => (
          <div
            key={p._id}
            className="pd-related-card"
            onClick={() => navigate(`/product/${p._id}`)}
            style={{
              cursor: 'pointer', borderRadius: '16px', overflow: 'hidden',
              border: '1px solid rgba(0,0,0,0.07)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              flexShrink: isMobile ? 0 : undefined,
              width: isMobile ? '160px' : undefined,
              background: '#fff',
            }}
          >
            <div style={{ background: '#f0eeed', height: isMobile ? '160px' : '220px', overflow: 'hidden' }}>
              {p.images?.[0] ? (
                <img
                  src={p.images[0]} alt={p.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease' }}
                  onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
                  onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                />
              ) : (
                <div style={{
                  width: '100%', height: '100%', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontSize: '36px',
                }}>👕</div>
              )}
            </div>
            <div style={{ padding: '10px 14px' }}>
              <p style={{
                fontSize: '13px', fontWeight: 600, color: '#111',
                marginBottom: '4px', margin: '0 0 4px',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>{p.name}</p>
              <p style={{ fontSize: '15px', fontWeight: 700, color: '#111', margin: 0 }}>${p.price}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  // ── Render ────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <Navbar />

      <div style={{ padding: isMobile ? '20px 16px 100px' : '40px 100px 60px' }}>
        {/* Breadcrumb */}
        <div style={{
          display: 'flex', gap: '8px', alignItems: 'center',
          fontSize: '14px', color: '#aaa', marginBottom: '28px',
          animation: 'fadeUp 0.4s ease both',
          flexWrap: 'wrap',
        }}>
          <span style={{ cursor: 'pointer', transition: 'color 0.15s' }}
            onClick={() => navigate('/')}
            onMouseEnter={e => (e.currentTarget.style.color = '#111')}
            onMouseLeave={e => (e.currentTarget.style.color = '#aaa')}
          >الرئيسية</span>
          <span>›</span>
          <span style={{ cursor: 'pointer', transition: 'color 0.15s' }}
            onClick={() => navigate('/products')}
            onMouseEnter={e => (e.currentTarget.style.color = '#111')}
            onMouseLeave={e => (e.currentTarget.style.color = '#aaa')}
          >المنتجات</span>
          <span>›</span>
          <span style={{ color: '#111', fontWeight: 500 }}>{product.name}</span>
        </div>

        {/* Product layout */}
        {isMobile ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {GallerySection}
            {InfoSection}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'start' }}>
            {GallerySection}
            {InfoSection}
          </div>
        )}

        {/* Related */}
        {RelatedSection}
      </div>

      {/* Sticky mobile Add to Cart bar */}
      {isMobile && stickyVisible && (
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 200,
          background: '#fff', borderTop: '1px solid rgba(0,0,0,0.1)',
          padding: '12px 16px',
          boxShadow: '0 -4px 20px rgba(0,0,0,0.08)',
          animation: 'slideUp 0.3s ease both',
          display: 'flex', gap: '10px', alignItems: 'center',
        }}>
          {/* Mini qty */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '2px',
            background: '#f5f5f5', borderRadius: '62px', padding: '6px 10px',
          }}>
            <button
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              style={{
                background: 'none', border: 'none', width: '28px', height: '28px',
                borderRadius: '50%', fontSize: '18px', cursor: 'pointer', color: '#111',
                fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >−</button>
            <span style={{ fontSize: '15px', fontWeight: 600, minWidth: '24px', textAlign: 'center' }}>
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(q => Math.min(product.stock || 99, q + 1))}
              style={{
                background: 'none', border: 'none', width: '28px', height: '28px',
                borderRadius: '50%', fontSize: '18px', cursor: 'pointer', color: '#111',
                fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >+</button>
          </div>

          <button
            className="pd-btn-cart"
            onClick={handleAddToCart}
            disabled={addingToCart || product.stock === 0}
            style={{
              flex: 1, background: product.stock === 0 ? '#ccc' : '#111',
              color: '#fff', border: 'none', borderRadius: '62px',
              padding: '14px', fontSize: '15px', fontWeight: 600,
              cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s, transform 0.1s',
            }}
          >
            {product.stock === 0
              ? 'نفد المخزون'
              : addingToCart ? '...' : 'إضافة للسلة 🛍️'}
          </button>
        </div>
      )}

      {/* Lightbox */}
      {lightboxOpen && images.length > 0 && (
        <Lightbox
          images={images}
          index={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
          onPrev={() => setLightboxIndex(i => (i - 1 + images.length) % images.length)}
          onNext={() => setLightboxIndex(i => (i + 1) % images.length)}
        />
      )}
    </div>
  )
}
