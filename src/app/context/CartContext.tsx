import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { cartApi, guestCart, type CartItem, type GuestCartItem } from '../lib/api'
import { useAuth } from './AuthContext'

// ─── Unified display item ─────────────────────────────────────
export interface DisplayItem {
  id: string
  productId: string
  name: string
  image: string
  price: number
  quantity: number
  size: string
  color: string
}

function fromCartItem(i: CartItem): DisplayItem {
  return { id: i._id, productId: i.product._id, name: i.product.name, image: i.product.images?.[0] ?? '', price: i.product.price, quantity: i.quantity, size: i.size, color: i.color }
}

function fromGuestItem(i: GuestCartItem): DisplayItem {
  return { id: `${i.product._id}-${i.size}-${i.color}`, productId: i.product._id, name: i.product.name, image: i.product.images?.[0] ?? '', price: i.product.price, quantity: i.quantity, size: i.size, color: i.color }
}

// ─── Context type ─────────────────────────────────────────────
interface CartCtx {
  items: DisplayItem[]
  count: number
  open: boolean
  loading: boolean
  openCart: () => void
  closeCart: () => void
  toggleCart: () => void
  refresh: () => void
  update: (id: string, qty: number) => Promise<void>
  remove: (id: string) => Promise<void>
}

const Ctx = createContext<CartCtx>(null!)
export const useCart = () => useContext(Ctx)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [items, setItems] = useState<DisplayItem[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    if (user) {
      setLoading(true)
      cartApi.get()
        .then(d => setItems((d.cart?.items ?? []).map(fromCartItem)))
        .catch(() => {})
        .finally(() => setLoading(false))
    } else {
      setItems(guestCart.get().map(fromGuestItem))
    }
  }, [user])

  // Refresh on user change
  useEffect(() => { refresh() }, [refresh])

  const update = async (id: string, qty: number) => {
    if (qty < 1) return remove(id)
    if (user) {
      const d = await cartApi.update(id, qty).catch(() => null)
      if (d) setItems((d.cart?.items ?? []).map(fromCartItem))
    } else {
      const item = items.find(i => i.id === id)!
      setItems(guestCart.update(item.productId, item.size, item.color, qty).map(fromGuestItem))
    }
  }

  const remove = async (id: string) => {
    if (user) {
      const d = await cartApi.remove(id).catch(() => null)
      if (d) setItems((d.cart?.items ?? []).map(fromCartItem))
    } else {
      const item = items.find(i => i.id === id)!
      setItems(guestCart.remove(item.productId, item.size, item.color).map(fromGuestItem))
    }
  }

  const count = items.reduce((s, i) => s + i.quantity, 0)

  return (
    <Ctx.Provider value={{ items, count, open, loading, openCart: () => setOpen(true), closeCart: () => setOpen(false), toggleCart: () => setOpen(o => !o), refresh, update, remove }}>
      {children}
    </Ctx.Provider>
  )
}
