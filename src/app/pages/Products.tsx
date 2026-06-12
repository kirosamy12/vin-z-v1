import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { productsApi, type Product } from '../lib/api'
import Navbar from '../components/Navbar'
import { SlidersHorizontal, X, Search, ChevronDown } from 'lucide-react'

// ─── Constants ───────────────────────────────────────────────
const sortOptions = [
  { value: '-createdAt', label: 'الأحدث' },
  { value: 'price', label: 'السعر: من الأقل' },
  { value: '-price', label: 'السعر: من الأعلى' },
  { value: '-sold', label: 'الأكثر مبيعاً' },
]

const categories = ['الكل', 'T-Shirts', 'Jeans', 'Shirts', 'Shorts', 'Dresses', 'Casual', 'Formal', 'Party']

// ─── Shimmer keyframes injected once ─────────────────────────
const shimmerStyle = `
@keyframes shimmer {
  0% { background-position: -468px 0; }
  100% { background-position: 468px 0; }
}
@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
`

let styleInjected = false
function injectStyles() {
  if (styleInjected) return
  const el = document.createElement('style')
  el.textContent = shimmerStyle
  document.head.appendChild(el)
  styleInjected = true
}

// ─── Hooks ───────────────────────────────────────────────────
function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  return isMobile
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

// ─── Star Rating ─────────────────────────────────────────────
function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ color: i <= Math.round(rating) ? '#FFC633' : '#e0e0e0', fontSize: '12px' }}>★</span>
      ))}
    </div>
  )
}

// ─── Skeleton Card ───────────────────────────────────────────
function SkeletonCard() {
  const shimmerBg = 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)'
  const shimmerProps: React.CSSProperties = {
    background: shimmerBg,
    backgroundSize: '936px 100%',
    animation: 'shimmer 1.4s infinite linear',
  }
  return (
    <div style={{
      borderRadius: '20px',
      overflow: 'hidden',
      background: '#fff',
      border: '1px solid rgba(0,0,0,0.06)',
    }}>
      <div style={{ height: '250px', ...shimmerProps }} />
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ height: '16px', borderRadius: '8px', width: '70%', ...shimmerProps }} />
        <div style={{ height: '12px', borderRadius: '8px', width: '40%', ...shimmerProps }} />
        <div style={{ height: '20px', borderRadius: '8px', width: '30%', ...shimmerProps }} />
      </div>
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
        transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease',
        transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
        borderRadius: '20px',
        overflow: 'hidden',
        background: '#fff',
        boxShadow: hovered ? '0 16px 40px rgba(0,0,0,0.12)' : '0 2px 8px rgba(0,0,0,0.04)',
        border: '1px solid rgba(0,0,0,0.06)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Image */}
      <div style={{ background: '#f0eeed', height: '250px', position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            style={{
              width: '100%', height: '100%', objectFit: 'cover',
              transition: 'transform 0.4s ease',
              transform: hovered ? 'scale(1.06)' : 'scale(1)',
            }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px' }}>
            👕
          </div>
        )}

        {/* Discount badge */}
        {discount > 0 && (
          <div style={{
            position: 'absolute', top: '12px', right: '12px',
            background: 'rgba(255,51,51,0.12)', color: '#e53e3e',
            padding: '4px 10px', borderRadius: '62px', fontSize: '12px', fontWeight: 600,
          }}>
            -{discount}%
          </div>
        )}

        {/* Sold badge */}
        {product.sold > 0 && (
          <div style={{
            position: 'absolute', bottom: '10px', left: '10px',
            background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)',
            color: '#fff', padding: '3px 9px', borderRadius: '62px',
            fontSize: '11px', fontWeight: 500,
          }}>
            {product.sold}+ sold
          </div>
        )}

        {/* Hover overlay (desktop quick-view hint) */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'rgba(0,0,0,0.18)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: hovered ? 1 : 0,
          transition: 'opacity 0.2s ease',
          pointerEvents: 'none',
        }}>
          <span style={{
            background: '#fff', color: '#111',
            padding: '8px 20px', borderRadius: '62px',
            fontSize: '13px', fontWeight: 600,
          }}>
            عرض سريع
          </span>
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: '14px 16px', flex: 1 }}>
        <p style={{ fontSize: '15px', fontWeight: 700, color: '#111', marginBottom: '6px', fontFamily: 'system-ui, sans-serif', lineHeight: 1.3 }}>
          {product.name}
        </p>
        {product.rating > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <StarRating rating={product.rating} />
            <span style={{ fontSize: '12px', color: 'rgba(0,0,0,0.45)' }}>{product.rating}/5</span>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px', fontWeight: 700, color: '#111', fontFamily: 'system-ui, sans-serif' }}>
            ${product.price}
          </span>
          {product.originalPrice && (
            <span style={{ fontSize: '14px', color: 'rgba(0,0,0,0.38)', textDecoration: 'line-through', fontFamily: 'system-ui, sans-serif' }}>
              ${product.originalPrice}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Filter Panel (shared content for sidebar + drawer) ───────
interface FilterPanelProps {
  activeCategory: string
  setActiveCategory: (c: string) => void
  priceRange: [number, number]
  setPriceRange: (r: [number, number]) => void
  onApply?: () => void
  mobile?: boolean
}

function FilterPanel({ activeCategory, setActiveCategory, priceRange, setPriceRange, onApply, mobile }: FilterPanelProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', flex: 1 }}>
      {/* Categories */}
      <div>
        <p style={{ fontSize: '11px', fontWeight: 700, color: '#aaa', textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: '10px' }}>
          الفئات
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                textAlign: 'right',
                padding: '9px 12px', borderRadius: '10px',
                cursor: 'pointer', fontSize: '14px',
                color: activeCategory === cat ? '#111' : '#666',
                fontWeight: activeCategory === cat ? 700 : 400,
                background: activeCategory === cat ? '#f5f5f5' : 'transparent',
                border: 'none',
                transition: 'all 0.15s',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: '1px', background: '#f0f0f0' }} />

      {/* Price range */}
      <div>
        <p style={{ fontSize: '11px', fontWeight: 700, color: '#aaa', textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: '6px' }}>
          نطاق السعر
        </p>
        <p style={{ fontSize: '14px', color: '#111', fontWeight: 600, marginBottom: '10px' }}>
          ${priceRange[0]} — ${priceRange[1]}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div>
            <label style={{ fontSize: '12px', color: '#888', display: 'block', marginBottom: '4px' }}>الحد الأدنى</label>
            <input
              type="range" min={0} max={500} step={10}
              value={priceRange[0]}
              onChange={e => {
                const val = Number(e.target.value)
                if (val < priceRange[1]) setPriceRange([val, priceRange[1]])
              }}
              style={{ width: '100%', accentColor: '#111' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '12px', color: '#888', display: 'block', marginBottom: '4px' }}>الحد الأقصى</label>
            <input
              type="range" min={0} max={500} step={10}
              value={priceRange[1]}
              onChange={e => {
                const val = Number(e.target.value)
                if (val > priceRange[0]) setPriceRange([priceRange[0], val])
              }}
              style={{ width: '100%', accentColor: '#111' }}
            />
          </div>
        </div>
      </div>

      {/* Apply button (mobile only) */}
      {mobile && (
        <button
          onClick={onApply}
          style={{
            background: '#111', color: '#fff',
            border: 'none', borderRadius: '62px',
            padding: '14px', fontSize: '15px', fontWeight: 700,
            cursor: 'pointer', marginTop: 'auto',
            transition: 'opacity 0.15s',
          }}
        >
          تطبيق الفلاتر
        </button>
      )}
    </div>
  )
}

// ─── Active Chips ─────────────────────────────────────────────
interface ActiveChipsProps {
  activeCategory: string
  setActiveCategory: (c: string) => void
  priceRange: [number, number]
  setPriceRange: (r: [number, number]) => void
  sort: string
  setSort: (s: string) => void
}

function ActiveChips({ activeCategory, setActiveCategory, priceRange, setPriceRange, sort, setSort }: ActiveChipsProps) {
  const chips: { label: string; onRemove: () => void }[] = []

  if (activeCategory !== 'الكل') {
    chips.push({ label: `الفئة: ${activeCategory}`, onRemove: () => setActiveCategory('الكل') })
  }
  if (priceRange[0] > 0) {
    chips.push({ label: `الحد الأدنى: $${priceRange[0]}`, onRemove: () => setPriceRange([0, priceRange[1]]) })
  }
  if (priceRange[1] < 500) {
    chips.push({ label: `الحد الأقصى: $${priceRange[1]}`, onRemove: () => setPriceRange([priceRange[0], 500]) })
  }
  if (sort !== '-createdAt') {
    const label = sortOptions.find(o => o.value === sort)?.label || sort
    chips.push({ label: `ترتيب: ${label}`, onRemove: () => setSort('-createdAt') })
  }

  if (chips.length === 0) return null

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
      {chips.map(chip => (
        <div
          key={chip.label}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: '#f5f5f5', borderRadius: '62px',
            padding: '5px 12px', fontSize: '13px', color: '#333', fontWeight: 500,
          }}
        >
          {chip.label}
          <button
            onClick={chip.onRemove}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#888', padding: '0', display: 'flex', alignItems: 'center',
              lineHeight: 1,
            }}
          >
            <X size={13} />
          </button>
        </div>
      ))}
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────
function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div style={{ textAlign: 'center', padding: '80px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
      {/* Illustration */}
      <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="56" fill="#f5f5f5" />
        <rect x="36" y="38" width="48" height="44" rx="6" fill="#e0e0e0" />
        <rect x="44" y="46" width="32" height="4" rx="2" fill="#ccc" />
        <rect x="44" y="55" width="22" height="4" rx="2" fill="#ccc" />
        <rect x="44" y="64" width="28" height="4" rx="2" fill="#ccc" />
        <circle cx="82" cy="82" r="16" fill="#111" />
        <path d="M77 82H87M82 77V87" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" transform="rotate(45 82 82)" />
      </svg>
      <p style={{ fontSize: '20px', fontWeight: 700, color: '#111' }}>
        {hasFilters ? 'لا توجد نتائج' : 'لا توجد منتجات'}
      </p>
      <p style={{ fontSize: '14px', color: '#aaa', maxWidth: '260px', lineHeight: 1.6 }}>
        {hasFilters
          ? 'جرّب تعديل الفلاتر أو البحث بكلمات أخرى'
          : 'لم يتم إضافة منتجات بعد، تفقّد لاحقاً'}
      </p>
    </div>
  )
}

// ─── Main Products Page ───────────────────────────────────────
export default function Products() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isMobile = useIsMobile()

  // Filter / sort state
  const [sort, setSort] = useState('-createdAt')
  const [searchInput, setSearchInput] = useState('')
  const [activeCategory, setActiveCategory] = useState('الكل')
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500])

  // Drawer state (for temp values before "Apply")
  const [drawerCategory, setDrawerCategory] = useState('الكل')
  const [drawerPriceRange, setDrawerPriceRange] = useState<[number, number]>([0, 500])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false)

  // Data state
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)

  const brandId = searchParams.get('brand')
  const debouncedSearch = useDebounce(searchInput, 400)

  // Inject animation styles once
  useEffect(() => { injectStyles() }, [])

  // Fetch products
  useEffect(() => {
    setLoading(true)
    const params: Record<string, string | number> = { page, limit: 12, sort }
    if (debouncedSearch) params.search = debouncedSearch
    if (brandId) params.brand = brandId
    if (activeCategory !== 'الكل') params.category = activeCategory
    if (priceRange[0] > 0) params.minPrice = priceRange[0]
    if (priceRange[1] < 500) params.maxPrice = priceRange[1]

    productsApi.list(params)
      .then(d => { setProducts(d.products); setTotal(d.total) })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [page, sort, debouncedSearch, activeCategory, brandId, priceRange])

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [page])

  // Reset page when filters change
  useEffect(() => { setPage(1) }, [debouncedSearch, activeCategory, priceRange, sort])

  // Open drawer: sync drawer state with current applied state
  const openDrawer = useCallback(() => {
    setDrawerCategory(activeCategory)
    setDrawerPriceRange(priceRange)
    setDrawerOpen(true)
  }, [activeCategory, priceRange])

  // Apply drawer filters
  const applyDrawer = useCallback(() => {
    setActiveCategory(drawerCategory)
    setPriceRange(drawerPriceRange)
    setDrawerOpen(false)
  }, [drawerCategory, drawerPriceRange])

  const pages = Math.ceil(total / 12)
  const hasFilters = activeCategory !== 'الكل' || priceRange[0] > 0 || priceRange[1] < 500 || debouncedSearch !== ''
  const activeFilterCount = [
    activeCategory !== 'الكل',
    priceRange[0] > 0,
    priceRange[1] < 500,
  ].filter(Boolean).length

  const gridCols = isMobile ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)'

  const sortLabel = sortOptions.find(o => o.value === sort)?.label || 'ترتيب'

  return (
    <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <Navbar />

      <div style={{
        display: 'flex',
        gap: isMobile ? 0 : '32px',
        padding: isMobile ? '20px 16px' : '40px 60px',
        alignItems: 'flex-start',
        maxWidth: '1400px',
        margin: '0 auto',
      }}>

        {/* ── Desktop Sidebar ── */}
        {!isMobile && (
          <aside style={{ width: '240px', flexShrink: 0, position: 'sticky', top: '88px' }}>
            <div style={{
              background: '#fff', border: '1px solid rgba(0,0,0,0.08)',
              borderRadius: '20px', padding: '20px',
              display: 'flex', flexDirection: 'column', gap: '0',
            }}>
              <p style={{ fontSize: '16px', fontWeight: 700, color: '#111', marginBottom: '20px' }}>الفلاتر</p>
              <FilterPanel
                activeCategory={activeCategory}
                setActiveCategory={setActiveCategory}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
              />
            </div>
          </aside>
        )}

        {/* ── Main Content ── */}
        <main style={{ flex: 1, minWidth: 0 }}>

          {/* ─ Page Title ─ */}
          <div style={{ marginBottom: isMobile ? '16px' : '20px' }}>
            <h1 style={{
              fontSize: isMobile ? '22px' : '28px',
              fontWeight: 800, color: '#111',
              fontFamily: 'system-ui, sans-serif',
            }}>
              {activeCategory === 'الكل' ? 'كل المنتجات' : activeCategory}
            </h1>
            <p style={{ fontSize: '13px', color: '#aaa', marginTop: '4px' }}>
              {loading ? '...' : `${total} منتج`}
            </p>
          </div>

          {/* ─ Search bar (always full width on mobile, inline on desktop) ─ */}
          {isMobile ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '12px' }}>
              {/* Search input */}
              <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#aaa', pointerEvents: 'none' }} />
                <input
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  placeholder="بحث عن منتج..."
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    border: '1.5px solid #efefef', borderRadius: '62px',
                    padding: '10px 16px 10px 40px',
                    fontSize: '14px', outline: 'none',
                  }}
                />
                {searchInput && (
                  <button
                    onClick={() => setSearchInput('')}
                    style={{
                      position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: '#aaa',
                      display: 'flex', alignItems: 'center', padding: '0',
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Filter + Sort row */}
              <div style={{ display: 'flex', gap: '10px' }}>
                {/* Filter button */}
                <button
                  onClick={openDrawer}
                  style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: '6px', border: '1.5px solid #efefef', borderRadius: '62px',
                    background: '#fff', padding: '9px 16px', fontSize: '14px',
                    fontWeight: 600, cursor: 'pointer', color: '#111',
                    position: 'relative',
                  }}
                >
                  <SlidersHorizontal size={15} />
                  فلتر
                  {activeFilterCount > 0 && (
                    <span style={{
                      position: 'absolute', top: '-6px', right: '-6px',
                      background: '#111', color: '#fff',
                      width: '18px', height: '18px', borderRadius: '50%',
                      fontSize: '11px', fontWeight: 700,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                {/* Sort dropdown */}
                <div style={{ flex: 1, position: 'relative' }}>
                  <button
                    onClick={() => setSortDropdownOpen(v => !v)}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      gap: '6px', border: '1.5px solid #efefef', borderRadius: '62px',
                      background: '#fff', padding: '9px 14px', fontSize: '14px',
                      fontWeight: 600, cursor: 'pointer', color: '#111',
                    }}
                  >
                    <span style={{ fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {sortLabel}
                    </span>
                    <ChevronDown size={14} style={{ flexShrink: 0, transition: 'transform 0.2s', transform: sortDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
                  </button>
                  {sortDropdownOpen && (
                    <div style={{
                      position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
                      background: '#fff', border: '1px solid rgba(0,0,0,0.1)',
                      borderRadius: '14px', boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                      zIndex: 100, overflow: 'hidden',
                    }}>
                      {sortOptions.map(o => (
                        <button
                          key={o.value}
                          onClick={() => { setSort(o.value); setSortDropdownOpen(false) }}
                          style={{
                            width: '100%', textAlign: 'right', padding: '11px 14px',
                            fontSize: '14px', background: sort === o.value ? '#f5f5f5' : '#fff',
                            color: sort === o.value ? '#111' : '#444',
                            fontWeight: sort === o.value ? 700 : 400,
                            border: 'none', cursor: 'pointer',
                          }}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Desktop search + sort row */
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', marginBottom: '16px' }}>
              <div style={{ position: 'relative' }}>
                <Search size={15} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#aaa', pointerEvents: 'none' }} />
                <input
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  placeholder="بحث..."
                  style={{
                    border: '1.5px solid #efefef', borderRadius: '62px',
                    padding: '9px 16px 9px 40px',
                    fontSize: '14px', outline: 'none', width: '200px',
                  }}
                />
                {searchInput && (
                  <button
                    onClick={() => setSearchInput('')}
                    style={{
                      position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: '#aaa',
                      display: 'flex', alignItems: 'center', padding: '0',
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Sort dropdown desktop */}
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setSortDropdownOpen(v => !v)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    border: '1.5px solid #efefef', borderRadius: '62px',
                    background: '#fff', padding: '9px 16px', fontSize: '14px',
                    fontWeight: 500, cursor: 'pointer', color: '#333',
                  }}
                >
                  {sortLabel}
                  <ChevronDown size={14} style={{ transition: 'transform 0.2s', transform: sortDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
                </button>
                {sortDropdownOpen && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 6px)', right: 0,
                    background: '#fff', border: '1px solid rgba(0,0,0,0.1)',
                    borderRadius: '14px', boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                    zIndex: 100, minWidth: '160px', overflow: 'hidden',
                  }}>
                    {sortOptions.map(o => (
                      <button
                        key={o.value}
                        onClick={() => { setSort(o.value); setSortDropdownOpen(false) }}
                        style={{
                          width: '100%', textAlign: 'right', padding: '11px 16px',
                          fontSize: '14px', background: sort === o.value ? '#f5f5f5' : '#fff',
                          color: sort === o.value ? '#111' : '#444',
                          fontWeight: sort === o.value ? 700 : 400,
                          border: 'none', cursor: 'pointer',
                          transition: 'background 0.1s',
                        }}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ─ Active filter chips ─ */}
          <ActiveChips
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            sort={sort}
            setSort={setSort}
          />

          {/* ─ Grid ─ */}
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: isMobile ? '12px' : '20px' }}>
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <EmptyState hasFilters={hasFilters} />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: isMobile ? '12px' : '20px' }}>
              {products.map(p => (
                <ProductCard
                  key={p._id}
                  product={p}
                  onClick={() => navigate(`/product/${p._id}`)}
                />
              ))}
            </div>
          )}

          {/* ─ Pagination ─ */}
          {pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '40px', flexWrap: 'wrap' }}>
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  style={{
                    width: '36px', height: '36px', borderRadius: '50%', border: 'none',
                    background: page === p ? '#111' : '#f5f5f5',
                    color: page === p ? '#fff' : '#666',
                    cursor: 'pointer', fontSize: '14px', fontWeight: 600,
                    transition: 'all 0.15s',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* ── Mobile Filter Drawer ── */}
      {isMobile && drawerOpen && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setDrawerOpen(false)}
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0,0,0,0.4)',
              backdropFilter: 'blur(4px)',
              zIndex: 200,
              animation: 'fadeIn 0.2s ease',
            }}
          />

          {/* Bottom sheet */}
          <div
            style={{
              position: 'fixed', bottom: 0, left: 0, right: 0,
              background: '#fff',
              borderRadius: '24px 24px 0 0',
              padding: '0 20px 32px',
              zIndex: 201,
              maxHeight: '85vh',
              overflowY: 'auto',
              animation: 'slideUp 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 -8px 32px rgba(0,0,0,0.15)',
            }}
          >
            {/* Handle + Header */}
            <div style={{ position: 'sticky', top: 0, background: '#fff', paddingTop: '12px', paddingBottom: '16px', zIndex: 1 }}>
              {/* Drag handle */}
              <div style={{ width: '40px', height: '4px', background: '#e0e0e0', borderRadius: '2px', margin: '0 auto 16px' }} />

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <p style={{ fontSize: '17px', fontWeight: 700, color: '#111' }}>الفلاتر</p>
                <button
                  onClick={() => setDrawerOpen(false)}
                  style={{
                    background: '#f5f5f5', border: 'none', cursor: 'pointer',
                    width: '32px', height: '32px', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#555',
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <FilterPanel
              activeCategory={drawerCategory}
              setActiveCategory={setDrawerCategory}
              priceRange={drawerPriceRange}
              setPriceRange={setDrawerPriceRange}
              onApply={applyDrawer}
              mobile
            />
          </div>
        </>
      )}

      {/* Close sort dropdown on outside click */}
      {sortDropdownOpen && (
        <div
          onClick={() => setSortDropdownOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 99 }}
        />
      )}
    </div>
  )
}
