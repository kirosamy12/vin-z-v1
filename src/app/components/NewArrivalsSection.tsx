import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { productsApi, type Product } from '../lib/api'

function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: 'flex', gap: '1px' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ color: i <= Math.round(rating) ? '#FFC633' : '#e0e0e0', fontSize: '11px' }}>★</span>
      ))}
    </div>
  )
}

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
        flex: '1',
      }}
    >
      <div style={{ height: '280px', background: '#f0eeed', position: 'relative', overflow: 'hidden' }}>
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease', transform: hovered ? 'scale(1.06)' : 'scale(1)' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '56px' }}>👕</div>
        )}
        {discount > 0 && (
          <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(255,51,51,0.1)', color: '#f33', padding: '3px 10px', borderRadius: '62px', fontSize: '11px', fontWeight: 600 }}>
            -{discount}%
          </div>
        )}
      </div>
      <div style={{ padding: '14px 16px' }}>
        <p style={{ fontSize: '16px', fontWeight: 700, color: '#111', marginBottom: '6px', fontFamily: 'system-ui, sans-serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {product.name}
        </p>
        {product.rating > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
            <StarRating rating={product.rating} />
            <span style={{ fontSize: '11px', color: 'rgba(0,0,0,0.5)' }}>{product.rating}/5</span>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '20px', fontWeight: 700, color: '#111', fontFamily: 'system-ui, sans-serif' }}>${product.price}</span>
          {product.originalPrice && (
            <span style={{ fontSize: '15px', color: 'rgba(0,0,0,0.4)', textDecoration: 'line-through' }}>${product.originalPrice}</span>
          )}
        </div>
      </div>
    </div>
  )
}

export default function NewArrivalsSection() {
  const navigate = useNavigate()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productsApi.list({ limit: 4, sort: '-createdAt' })
      .then(d => setProducts(d.products))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Show skeleton while loading, hide only if no products after load
  if (!loading && products.length === 0) return null

  return (
    <div style={{
      background: '#fff',
      padding: '60px 100px',
      fontFamily: 'system-ui, sans-serif',
      borderTop: '1px solid rgba(0,0,0,0.06)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
        <h2 style={{ fontSize: '40px', fontWeight: 800, color: '#111', fontFamily: 'Integral CF, sans-serif', letterSpacing: '-0.5px' }}>
          NEW ARRIVALS
        </h2>
        <button
          onClick={() => navigate('/products')}
          style={{
            background: '#fff', color: '#111', border: '1.5px solid rgba(0,0,0,0.15)',
            borderRadius: '62px', padding: '12px 32px', fontSize: '15px', fontWeight: 600,
            cursor: 'pointer', transition: 'all 0.15s',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#f5f5f5' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#fff' }}
        >
          View All
        </button>
      </div>

      {/* Products Grid */}
      <div style={{ display: 'flex', gap: '20px' }}>
        {loading ? (
          // Skeleton
          [1, 2, 3, 4].map(i => (
            <div key={i} style={{ flex: 1, borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.06)' }}>
              <div style={{ height: '280px', background: '#f0f0f0', animation: 'shimmer 1.4s infinite linear', backgroundImage: 'linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%)', backgroundSize: '800px 100%' }} />
              <div style={{ padding: '14px 16px' }}>
                <div style={{ height: '18px', background: '#f0f0f0', borderRadius: '6px', marginBottom: '8px', width: '70%' }} />
                <div style={{ height: '22px', background: '#f0f0f0', borderRadius: '6px', width: '40%' }} />
              </div>
            </div>
          ))
        ) : (
          products.map(p => (
            <ProductCard key={p._id} product={p} onClick={() => navigate(`/product/${p._id}`)} />
          ))
        )}
      </div>
    </div>
  )
}
