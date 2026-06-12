import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { CheckCircle, ArrowLeft } from 'lucide-react'
import Navbar from '../components/Navbar'
import { ordersApi, guestOrderApi, guestCart, type Order } from '../lib/api'
import { useAuth } from '../context/AuthContext'

function useIsMobile() {
  const [m, setM] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const h = () => setM(window.innerWidth < 768)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])
  return m
}

interface CheckoutItem { productId: string; name: string; image: string; price: number; quantity: number; size: string; color: string }

function Field({ label, value, onChange, placeholder, type = 'text', required }: {
  label: string; value: string; onChange: (v: string) => void
  placeholder?: string; type?: string; required?: boolean
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontSize: '13px', fontWeight: 600, color: '#555' }}>{label}{required && <span style={{ color: '#f33' }}> *</span>}</label>
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ padding: '12px 16px', border: '1.5px solid rgba(0,0,0,0.12)', borderRadius: '12px', fontSize: '14px', outline: 'none', transition: 'border-color 0.15s' }}
        onFocus={e => { (e.target as HTMLInputElement).style.borderColor = '#111' }}
        onBlur={e => { (e.target as HTMLInputElement).style.borderColor = 'rgba(0,0,0,0.12)' }}
      />
    </div>
  )
}

export default function Checkout() {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const { user } = useAuth()

  const [items, setItems] = useState<CheckoutItem[]>([])
  const [coupon, setCoupon] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState<Order | null>(null)
  const [error, setError] = useState('')

  // Guest info
  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [guestPhone, setGuestPhone] = useState('')

  // Shipping
  const [shipName, setShipName] = useState('')
  const [shipStreet, setShipStreet] = useState('')
  const [shipCity, setShipCity] = useState('')
  const [shipCountry, setShipCountry] = useState('Egypt')
  const [shipPhone, setShipPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [payMethod, setPayMethod] = useState<'cash' | 'card'>('cash')

  useEffect(() => {
    const raw = sessionStorage.getItem('checkout_items')
    const cp = sessionStorage.getItem('checkout_coupon') || ''
    if (!raw) { navigate('/cart'); return }
    setItems(JSON.parse(raw))
    setCoupon(cp)
    // Pre-fill from user if logged in
    if (user) { setGuestName(user.name); setGuestEmail(user.email); setGuestPhone(user.phone || '') }
  }, [user])

  // Sync shipping name/phone from guest info
  useEffect(() => { if (!shipName) setShipName(guestName) }, [guestName])
  useEffect(() => { if (!shipPhone) setShipPhone(guestPhone) }, [guestPhone])

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const discount = coupon ? subtotal * 0.1 : 0
  const shipping = subtotal - discount >= 200 ? 0 : 15
  const total = subtotal - discount + shipping

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!user && !guestName.trim()) return setError('Name is required')
    if (!user && !guestPhone.trim()) return setError('Phone is required')
    if (!shipStreet.trim() || !shipCity.trim()) return setError('Shipping address is required')

    setSubmitting(true)
    try {
      const orderItems = items.map(i => ({ product: i.productId, quantity: i.quantity, size: i.size, color: i.color }))
      const shippingAddress = { name: shipName || guestName, street: shipStreet, city: shipCity, country: shipCountry, phone: shipPhone || guestPhone }

      let result: Order
      if (user) {
      const d = await ordersApi.create({ items: orderItems, shippingAddress: { label: 'Checkout', ...shippingAddress }, paymentMethod: payMethod, couponCode: coupon || undefined })
        result = d.order
      } else {
        const d = await guestOrderApi.create({ items: orderItems, shippingAddress, guestInfo: { name: guestName, email: guestEmail, phone: guestPhone }, paymentMethod: payMethod, couponCode: coupon || undefined })
        result = d.order
        guestCart.clear()
      }

      sessionStorage.removeItem('checkout_items')
      sessionStorage.removeItem('checkout_coupon')
      setDone(result)
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  // ── Success screen ────────────────────────────────────────
  if (done) {
    return (
      <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif' }}>
        <Navbar />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', padding: '40px 20px', textAlign: 'center' }}>
          <CheckCircle size={64} color="#22c55e" style={{ marginBottom: '20px' }} />
          <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#111', fontFamily: 'Integral CF, sans-serif', marginBottom: '12px' }}>ORDER PLACED!</h2>
          <p style={{ fontSize: '15px', color: '#666', marginBottom: '8px' }}>
            Order #{done._id.slice(-8).toUpperCase()}
          </p>
          <p style={{ fontSize: '14px', color: '#888', marginBottom: '32px', maxWidth: '360px' }}>
            Thank you for your order. We'll start processing it right away.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button onClick={() => navigate('/')} style={{ background: '#111', color: '#fff', border: 'none', borderRadius: '62px', padding: '13px 32px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
              Continue Shopping
            </button>
            {user && (
              <button onClick={() => navigate('/account')} style={{ background: '#fff', color: '#111', border: '1.5px solid rgba(0,0,0,0.15)', borderRadius: '62px', padding: '13px 32px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
                View Orders
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <Navbar />
      <div style={{ padding: isMobile ? '24px 20px' : '48px 100px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
          <button onClick={() => navigate('/cart')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#666', padding: 0 }}>
            <ArrowLeft size={20} />
          </button>
          <h1 style={{ fontSize: isMobile ? '22px' : '30px', fontWeight: 800, color: '#111', fontFamily: 'Integral CF, sans-serif' }}>CHECKOUT</h1>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: '32px', flexDirection: isMobile ? 'column' : 'row', alignItems: 'flex-start' }}>

            {/* Left — forms */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>

              {/* Guest info (only if not logged in) */}
              {!user && (
                <div style={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '20px', padding: isMobile ? '20px 16px' : '24px' }}>
                  <p style={{ fontSize: '16px', fontWeight: 700, color: '#111', marginBottom: '20px' }}>Your Information</p>
                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>
                    <Field label="Full Name" value={guestName} onChange={setGuestName} placeholder="Ahmed Mohamed" required />
                    <Field label="Phone Number" value={guestPhone} onChange={setGuestPhone} placeholder="+20 1XX XXX XXXX" type="tel" required />
                    <div style={{ gridColumn: isMobile ? 'auto' : '1 / -1' }}>
                      <Field label="Email (optional)" value={guestEmail} onChange={setGuestEmail} placeholder="you@email.com" type="email" />
                    </div>
                  </div>
                </div>
              )}

              {/* Shipping address */}
              <div style={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '20px', padding: isMobile ? '20px 16px' : '24px' }}>
                <p style={{ fontSize: '16px', fontWeight: 700, color: '#111', marginBottom: '20px' }}>Shipping Address</p>
                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>
                  <Field label="Full Name" value={shipName} onChange={setShipName} placeholder="Ahmed Mohamed" required />
                  <Field label="Phone" value={shipPhone} onChange={setShipPhone} placeholder="+20 1XX XXX XXXX" type="tel" required />
                  <div style={{ gridColumn: isMobile ? 'auto' : '1 / -1' }}>
                    <Field label="Street Address" value={shipStreet} onChange={setShipStreet} placeholder="123 El Tahrir St, Apt 4" required />
                  </div>
                  <Field label="City" value={shipCity} onChange={setShipCity} placeholder="Cairo" required />
                  <Field label="Country" value={shipCountry} onChange={setShipCountry} placeholder="Egypt" />
                </div>
              </div>

              {/* Payment method */}
              <div style={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '20px', padding: isMobile ? '20px 16px' : '24px' }}>
                <p style={{ fontSize: '16px', fontWeight: 700, color: '#111', marginBottom: '16px' }}>Payment Method</p>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  {([['cash', '💵 Cash on Delivery'], ['card', '💳 Credit / Debit Card']] as const).map(([val, label]) => (
                    <label key={val} style={{
                      flex: 1, minWidth: '140px', display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '14px 16px', border: `2px solid ${payMethod === val ? '#111' : 'rgba(0,0,0,0.1)'}`,
                      borderRadius: '12px', cursor: 'pointer', transition: 'border-color 0.15s',
                    }}>
                      <input type="radio" value={val} checked={payMethod === val} onChange={() => setPayMethod(val)} style={{ accentColor: '#111' }} />
                      <span style={{ fontSize: '14px', fontWeight: 600 }}>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div style={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '20px', padding: isMobile ? '20px 16px' : '24px' }}>
                <p style={{ fontSize: '16px', fontWeight: 700, color: '#111', marginBottom: '16px' }}>Order Notes <span style={{ fontWeight: 400, fontSize: '13px', color: '#888' }}>(optional)</span></p>
                <textarea
                  value={notes} onChange={e => setNotes(e.target.value)}
                  placeholder="Special delivery instructions..."
                  rows={3}
                  style={{ width: '100%', padding: '12px 16px', border: '1.5px solid rgba(0,0,0,0.12)', borderRadius: '12px', fontSize: '14px', outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' }}
                />
              </div>
            </div>

            {/* Right — summary */}
            <div style={{ width: isMobile ? '100%' : '360px', flexShrink: 0, position: isMobile ? 'static' : 'sticky', top: '80px' }}>
              <div style={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: '20px', padding: '24px', marginBottom: '16px' }}>
                <p style={{ fontSize: '16px', fontWeight: 700, color: '#111', marginBottom: '16px' }}>Order Summary</p>

                {/* Items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                  {items.map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: '#f0eeed', overflow: 'hidden', flexShrink: 0 }}>
                        {item.image && <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '13px', fontWeight: 600, color: '#111', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</p>
                        <p style={{ fontSize: '12px', color: '#888' }}>Qty: {item.quantity}{item.size ? ` · ${item.size}` : ''}</p>
                      </div>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: '#111', flexShrink: 0 }}>${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid rgba(0,0,0,0.08)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <SumLine label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
                  {discount > 0 && <SumLine label="Discount" value={`-$${discount.toFixed(2)}`} green />}
                  <SumLine label="Shipping" value={shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`} green={shipping === 0} />
                  <div style={{ borderTop: '1px solid rgba(0,0,0,0.08)', paddingTop: '10px' }}>
                    <SumLine label="Total" value={`$${total.toFixed(2)}`} bold />
                  </div>
                </div>
              </div>

              {error && (
                <div style={{ background: '#fff0f0', border: '1px solid #fca5a5', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px' }}>
                  <p style={{ fontSize: '13px', color: '#dc2626' }}>{error}</p>
                </div>
              )}

              <button type="submit" disabled={submitting} style={{
                width: '100%', background: submitting ? '#666' : '#111', color: '#fff',
                border: 'none', borderRadius: '62px', padding: '16px',
                fontSize: '15px', fontWeight: 600, cursor: submitting ? 'wait' : 'pointer',
                transition: 'background 0.15s',
              }}>
                {submitting ? 'Placing Order...' : `Place Order · $${total.toFixed(2)}`}
              </button>

              <p style={{ fontSize: '12px', color: '#888', textAlign: 'center', marginTop: '12px' }}>
                By placing your order you agree to our terms and conditions.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

function SumLine({ label, value, bold, green }: { label: string; value: string; bold?: boolean; green?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span style={{ fontSize: '13px', color: bold ? '#111' : '#666', fontWeight: bold ? 700 : 400 }}>{label}</span>
      <span style={{ fontSize: '13px', fontWeight: bold ? 800 : 600, color: green ? '#22c55e' : (bold ? '#111' : '#333') }}>{value}</span>
    </div>
  )
}
