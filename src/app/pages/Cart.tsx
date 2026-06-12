import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, Tag } from 'lucide-react'
import Navbar from '../components/Navbar'
import { cartApi, guestCart, type CartItem, type GuestCartItem } from '../lib/api'
import { useAuth } from '../context/AuthContext'

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  return isMobile
}

// ─── Unified item type for display ───────────────────────────
interface DisplayItem {
  id: string          // cartItem._id or `${productId}-${size}-${color}`
  productId: string
  name: string
  image: string
  price: number
  quantity: number
  size: string
  color: string
}

function toDisplay(item: CartItem): DisplayItem {
  return {
    id: item._id,
    productId: item.product._id,
    name: item.product.name,
    image: item.product.images?.[0] ?? '',
    price: item.product.price,
    quantity: item.quantity,
    size: item.size,
    color: item.color,
  }
}

function guestToDisplay(item: GuestCartItem): DisplayItem {
  return {
    id: `${item.product._id}-${item.size}-${item.color}`,
    productId: item.product._id,
    name: item.product.name,
    image: item.product.images?.[0] ?? '',
    price: item.product.price,
    quantity: item.quantity,
    size: item.size,
    color: item.color,
  }
}

// ─── Cart Item Row ────────────────────────────────────────────
function CartItemRow({ item, onUpdate, onRemove }: {
  item: DisplayItem
  onUpdate: (id: string, qty: number) => void
  onRemove: (id: string) => void
}) {
  const isMobile = useIsMobile()

  return (
    <div style={{ display: 'flex', gap: '16px', padding: '20px 0', borderBottom: '1px solid rgba(0,0,0,0.06)', alignItems: isMobile ? 'flex-start' : 'center' }}>
      {/* Image */}
      <div style={{ width: isMobile ? '80px' : '100px', height: isMobile ? '80px' : '100px', borderRadius: '12px', overflow: 'hidden', background: '#f0eeed', flexShrink: 0 }}>
        {item.image
          ? <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ShoppingBag size={28} color="#ccc" /></div>
        }
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: isMobile ? '14px' : '16px', fontWeight: 700, color: '#111', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {item.name}
        </p>
        {(item.size || item.color) && (
          <div style={{ display: 'flex', gap: '12px', marginBottom: '8px' }}>
            {item.size && <span style={{ fontSize: '12px', color: '#888' }}>Size: <b style={{ color: '#555' }}>{item.size}</b></span>}
            {item.color && <span style={{ fontSize: '12px', color: '#888' }}>Color: <b style={{ color: '#555' }}>{item.color}</b></span>}
          </div>
        )}
        <p style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: 800, color: '#111' }}>${(item.price * item.quantity).toFixed(2)}</p>
      </div>

      {/* Qty + Remove */}
      <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'flex-end' : 'center', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid rgba(0,0,0,0.1)', borderRadius: '62px', overflow: 'hidden' }}>
          <button onClick={() => onUpdate(item.id, item.quantity - 1)} disabled={item.quantity <= 1}
            style={{ width: '36px', height: '36px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: item.quantity <= 1 ? 0.3 : 1 }}>
            <Minus size={14} />
          </button>
          <span style={{ minWidth: '28px', textAlign: 'center', fontSize: '14px', fontWeight: 700 }}>{item.quantity}</span>
          <button onClick={() => onUpdate(item.id, item.quantity + 1)}
            style={{ width: '36px', height: '36px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Plus size={14} />
          </button>
        </div>
        <button onClick={() => onRemove(item.id)}
          style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ff4444', padding: '6px', borderRadius: '8px', display: 'flex', alignItems: 'center', transition: 'background 0.15s' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#fff0f0' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  )
}

// ─── Order Summary ────────────────────────────────────────────
function OrderSummary({ items, coupon, onCheckout }: { items: DisplayItem[]; coupon: string; onCheckout: () => void }) {
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const discount = coupon ? subtotal * 0.1 : 0
  const shipping = subtotal - discount >= 200 ? 0 : 15
  const total = subtotal - discount + shipping

  return (
    <div style={{ background: '#f9f9f9', borderRadius: '20px', padding: '24px' }}>
      <p style={{ fontSize: '18px', fontWeight: 800, color: '#111', marginBottom: '20px' }}>Order Summary</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
        <SumRow label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
        {discount > 0 && <SumRow label="Discount (10%)" value={`-$${discount.toFixed(2)}`} color="#22c55e" />}
        <SumRow label="Shipping" value={shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`} color={shipping === 0 ? '#22c55e' : undefined} />
        <div style={{ height: '1px', background: 'rgba(0,0,0,0.08)' }} />
        <SumRow label="Total" value={`$${total.toFixed(2)}`} bold />
      </div>
      <button onClick={onCheckout} style={{ width: '100%', background: '#111', color: '#fff', border: 'none', borderRadius: '62px', padding: '16px', fontSize: '15px', fontWeight: 600, cursor: 'pointer', transition: 'background 0.15s' }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#333' }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#111' }}
      >
        Proceed to Checkout →
      </button>
      {shipping > 0 && (
        <p style={{ fontSize: '12px', color: '#888', textAlign: 'center', marginTop: '12px' }}>
          Add ${(200 - (subtotal - discount)).toFixed(2)} more for free shipping
        </p>
      )}
    </div>
  )
}

function SumRow({ label, value, bold, color }: { label: string; value: string; bold?: boolean; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span style={{ fontSize: '14px', color: bold ? '#111' : '#666', fontWeight: bold ? 700 : 400 }}>{label}</span>
      <span style={{ fontSize: '14px', fontWeight: bold ? 800 : 600, color: color || (bold ? '#111' : '#333') }}>{value}</span>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────
export default function CartPage() {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const { user } = useAuth()
  const [items, setItems] = useState<DisplayItem[]>([])
  const [loading, setLoading] = useState(true)
  const [coupon, setCoupon] = useState('')
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')

  useEffect(() => {
    if (user) {
      cartApi.get()
        .then(d => setItems((d.cart?.items ?? []).map(toDisplay)))
        .catch(() => setItems([]))
        .finally(() => setLoading(false))
    } else {
      setItems(guestCart.get().map(guestToDisplay))
      setLoading(false)
    }
  }, [user])

  const handleUpdate = async (id: string, qty: number) => {
    if (qty < 1) return handleRemove(id)
    if (user) {
      const d = await cartApi.update(id, qty).catch(() => null)
      if (d) setItems((d.cart?.items ?? []).map(toDisplay))
    } else {
      const item = items.find(i => i.id === id)!
      const updated = guestCart.update(item.productId, item.size, item.color, qty)
      setItems(updated.map(guestToDisplay))
    }
  }

  const handleRemove = async (id: string) => {
    if (user) {
      const d = await cartApi.remove(id).catch(() => null)
      if (d) setItems((d.cart?.items ?? []).map(toDisplay))
    } else {
      const item = items.find(i => i.id === id)!
      const updated = guestCart.remove(item.productId, item.size, item.color)
      setItems(updated.map(guestToDisplay))
    }
  }

  const applyCoupon = () => {
    if (couponInput.trim().toUpperCase() === 'SHOP10') {
      setCoupon(couponInput.trim()); setCouponError('')
    } else {
      setCouponError('Invalid coupon code')
    }
  }

  const handleCheckout = () => {
    // Pass cart state to checkout via sessionStorage
    sessionStorage.setItem('checkout_items', JSON.stringify(items))
    sessionStorage.setItem('checkout_coupon', coupon)
    navigate('/checkout')
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <Navbar />
      <div style={{ padding: isMobile ? '40px 20px' : '60px 100px' }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{ display: 'flex', gap: '16px', padding: '20px 0', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
            <div style={{ width: '100px', height: '100px', borderRadius: '12px', background: 'linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)', backgroundSize: '800px 100%', animation: 'shimmer 1.4s infinite linear', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ height: '18px', background: '#f0f0f0', borderRadius: '6px', width: '60%', marginBottom: '10px' }} />
              <div style={{ height: '14px', background: '#f0f0f0', borderRadius: '6px', width: '30%' }} />
            </div>
          </div>
        ))}
      </div>
      <style>{`@keyframes shimmer{0%{background-position:-800px 0}100%{background-position:800px 0}}`}</style>
    </div>
  )

  if (items.length === 0) return (
    <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <Navbar />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '16px' }}>
        <ShoppingBag size={56} color="#e0e0e0" />
        <p style={{ fontSize: '20px', fontWeight: 700, color: '#111' }}>Your cart is empty</p>
        <p style={{ fontSize: '14px', color: '#888' }}>Looks like you haven't added anything yet.</p>
        <button onClick={() => navigate('/products')} style={{ background: '#111', color: '#fff', border: 'none', borderRadius: '62px', padding: '13px 36px', fontSize: '15px', fontWeight: 600, cursor: 'pointer', marginTop: '8px' }}>
          Browse Products
        </button>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <Navbar />
      <div style={{ padding: isMobile ? '24px 20px' : '48px 100px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
          <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#666', padding: 0 }}>
            <ArrowLeft size={20} />
          </button>
          <h1 style={{ fontSize: isMobile ? '24px' : '32px', fontWeight: 800, color: '#111', fontFamily: 'Integral CF, sans-serif' }}>YOUR CART</h1>
          <span style={{ fontSize: '14px', color: '#888' }}>({items.length} {items.length === 1 ? 'item' : 'items'})</span>
        </div>

        <div style={{ display: 'flex', gap: '32px', flexDirection: isMobile ? 'column' : 'row', alignItems: 'flex-start' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '20px', padding: isMobile ? '0 16px' : '0 24px', marginBottom: '20px' }}>
              {items.map(item => <CartItemRow key={item.id} item={item} onUpdate={handleUpdate} onRemove={handleRemove} />)}
            </div>
            <div style={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '20px', padding: isMobile ? '16px' : '20px 24px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
              <Tag size={16} color="#888" />
              <input value={couponInput} onChange={e => { setCouponInput(e.target.value); setCouponError('') }}
                placeholder="Add promo code" onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                style={{ flex: 1, minWidth: '140px', border: 'none', outline: 'none', fontSize: '14px', background: 'transparent' }} />
              {coupon
                ? <span style={{ fontSize: '13px', color: '#22c55e', fontWeight: 600 }}>✓ Applied!</span>
                : <button onClick={applyCoupon} style={{ background: '#111', color: '#fff', border: 'none', borderRadius: '62px', padding: '9px 20px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Apply</button>
              }
              {couponError && <p style={{ width: '100%', fontSize: '12px', color: '#f33', margin: 0 }}>{couponError}</p>}
            </div>
          </div>

          <div style={{ width: isMobile ? '100%' : '360px', flexShrink: 0 }}>
            <OrderSummary items={items} coupon={coupon} onCheckout={handleCheckout} />
          </div>
        </div>
      </div>
    </div>
  )
}
