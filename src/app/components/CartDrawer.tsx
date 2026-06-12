import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'

export default function CartDrawer() {
  const navigate = useNavigate()
  const { items, count, open, loading, closeCart, update, remove } = useCart()
  const overlayRef = useRef<HTMLDivElement>(null)

  // Lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') closeCart() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [closeCart])

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = subtotal >= 200 ? 0 : 15
  const total = subtotal + shipping

  const handleCheckout = () => {
    sessionStorage.setItem('checkout_items', JSON.stringify(items))
    sessionStorage.setItem('checkout_coupon', '')
    closeCart()
    navigate('/checkout')
  }

  return (
    <>
      <style>{`
        @keyframes drawerIn  { from { transform: translateX(100%) } to { transform: translateX(0) } }
        @keyframes drawerOut { from { transform: translateX(0) }    to { transform: translateX(100%) } }
        @keyframes fadeIn    { from { opacity: 0 } to { opacity: 1 } }
      `}</style>

      {/* Overlay */}
      {open && (
        <div
          ref={overlayRef}
          onClick={closeCart}
          style={{
            position: 'fixed', inset: 0, zIndex: 200,
            background: 'rgba(0,0,0,0.4)',
            backdropFilter: 'blur(2px)',
            animation: 'fadeIn 0.25s ease',
          }}
        />
      )}

      {/* Drawer */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: 'min(420px, 100vw)',
        background: '#fff',
        zIndex: 201,
        display: 'flex', flexDirection: 'column',
        boxShadow: '-8px 0 40px rgba(0,0,0,0.12)',
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)',
        fontFamily: 'system-ui, sans-serif',
      }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingBag size={20} />
            <span style={{ fontSize: '18px', fontWeight: 800, color: '#111', fontFamily: 'Integral CF, sans-serif' }}>YOUR CART</span>
            {count > 0 && (
              <span style={{ background: '#111', color: '#fff', borderRadius: '62px', padding: '2px 8px', fontSize: '12px', fontWeight: 700 }}>
                {count}
              </span>
            )}
          </div>
          <button onClick={closeCart} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '8px', display: 'flex', alignItems: 'center', color: '#666', transition: 'background 0.15s' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#f5f5f5' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 24px' }}>
          {loading && (
            <div style={{ padding: '40px 0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ width: '72px', height: '72px', borderRadius: '12px', background: 'linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)', backgroundSize: '400px 100%', animation: 'shimmer 1.4s infinite linear', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ height: '14px', background: '#f0f0f0', borderRadius: '4px', marginBottom: '8px', width: '60%' }} />
                    <div style={{ height: '18px', background: '#f0f0f0', borderRadius: '4px', width: '35%' }} />
                  </div>
                </div>
              ))}
              <style>{`@keyframes shimmer{0%{background-position:-400px 0}100%{background-position:400px 0}}`}</style>
            </div>
          )}

          {!loading && items.length === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60%', gap: '12px', paddingTop: '60px' }}>
              <ShoppingBag size={48} color="#e0e0e0" />
              <p style={{ fontSize: '16px', fontWeight: 600, color: '#aaa' }}>Your cart is empty</p>
              <button onClick={() => { closeCart(); navigate('/products') }}
                style={{ background: '#111', color: '#fff', border: 'none', borderRadius: '62px', padding: '11px 28px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', marginTop: '8px' }}>
                Browse Products
              </button>
            </div>
          )}

          {!loading && items.map(item => (
            <div key={item.id} style={{ display: 'flex', gap: '14px', padding: '16px 0', borderBottom: '1px solid rgba(0,0,0,0.06)', alignItems: 'flex-start' }}>
              {/* Image */}
              <div style={{ width: '72px', height: '72px', borderRadius: '10px', overflow: 'hidden', background: '#f0eeed', flexShrink: 0 }}>
                {item.image
                  ? <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ShoppingBag size={22} color="#ccc" /></div>
                }
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '14px', fontWeight: 700, color: '#111', marginBottom: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.name}
                </p>
                {(item.size || item.color) && (
                  <p style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>
                    {[item.size, item.color].filter(Boolean).join(' · ')}
                  </p>
                )}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  {/* Qty */}
                  <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid rgba(0,0,0,0.1)', borderRadius: '62px', overflow: 'hidden' }}>
                    <button onClick={() => update(item.id, item.quantity - 1)} disabled={item.quantity <= 1}
                      style={{ width: '28px', height: '28px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: item.quantity <= 1 ? 0.3 : 1 }}>
                      <Minus size={12} />
                    </button>
                    <span style={{ minWidth: '22px', textAlign: 'center', fontSize: '13px', fontWeight: 700 }}>{item.quantity}</span>
                    <button onClick={() => update(item.id, item.quantity + 1)}
                      style={{ width: '28px', height: '28px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Plus size={12} />
                    </button>
                  </div>

                  {/* Price + remove */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 800, color: '#111' }}>${(item.price * item.quantity).toFixed(2)}</span>
                    <button onClick={() => remove(item.id)}
                      style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ccc', padding: '4px', borderRadius: '6px', display: 'flex', transition: 'color 0.15s' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#ff4444' }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#ccc' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ padding: '16px 24px 24px', borderTop: '1px solid rgba(0,0,0,0.08)', background: '#fff' }}>
            {/* Totals */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', color: '#888' }}>Subtotal</span>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>${subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', color: '#888' }}>Shipping</span>
                <span style={{ fontSize: '13px', fontWeight: 600, color: shipping === 0 ? '#22c55e' : '#333' }}>{shipping === 0 ? 'Free' : `$${shipping}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(0,0,0,0.08)', paddingTop: '8px', marginTop: '4px' }}>
                <span style={{ fontSize: '15px', fontWeight: 700, color: '#111' }}>Total</span>
                <span style={{ fontSize: '16px', fontWeight: 800, color: '#111' }}>${total.toFixed(2)}</span>
              </div>
            </div>

            {shipping > 0 && (
              <p style={{ fontSize: '11px', color: '#aaa', textAlign: 'center', marginBottom: '12px' }}>
                Add ${(200 - subtotal).toFixed(2)} more for free shipping
              </p>
            )}

            <button onClick={handleCheckout} style={{
              width: '100%', background: '#111', color: '#fff', border: 'none',
              borderRadius: '62px', padding: '15px', fontSize: '15px', fontWeight: 600,
              cursor: 'pointer', transition: 'background 0.15s',
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#333' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#111' }}
            >
              Checkout · ${total.toFixed(2)}
            </button>
          </div>
        )}
      </div>
    </>
  )
}
