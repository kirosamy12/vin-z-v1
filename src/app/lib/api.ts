const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// ─── Token helpers ───────────────────────────────────────────
export const getToken = () => localStorage.getItem('shop_token')
export const setToken = (t: string) => localStorage.setItem('shop_token', t)
export const removeToken = () => localStorage.removeItem('shop_token')

// ─── Core fetch wrapper ──────────────────────────────────────
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}

const get = <T>(path: string) => request<T>(path)
const post = <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) })
const put = <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) })
const del = <T>(path: string) => request<T>(path, { method: 'DELETE' })

// ─── Auth ────────────────────────────────────────────────────
export const authApi = {
  register: (body: { name: string; email: string; password: string }) =>
    post<{ token: string; refreshToken: string; user: User }>('/auth/register', body),

  login: (body: { email: string; password: string }) =>
    post<{ token: string; refreshToken: string; user: User }>('/auth/login', body),

  logout: () => post('/auth/logout', {}),

  me: () => get<{ user: User }>('/auth/me'),

  updateMe: (body: Partial<User>) => put<{ user: User }>('/auth/me', body),

  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    put('/auth/change-password', body),
}

// ─── Products ────────────────────────────────────────────────
export const productsApi = {
  list: (params?: Record<string, string | number>) => {
    const qs = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : ''
    return get<{ products: Product[]; total: number; pages: number }>(`/products${qs}`)
  },
  get: (id: string) => get<{ product: Product }>(`/products/${id}`),
}

// ─── Cart ────────────────────────────────────────────────────
export const cartApi = {
  get: () => get<{ cart: Cart }>('/cart'),
  add: (body: { product: string; quantity: number; size?: string; color?: string }) =>
    post<{ cart: Cart }>('/cart/items', body),
  update: (itemId: string, quantity: number) =>
    put<{ cart: Cart }>(`/cart/items/${itemId}`, { quantity }),
  remove: (itemId: string) => del<{ cart: Cart }>(`/cart/items/${itemId}`),
  clear: () => del('/cart'),
}

// ─── Orders ──────────────────────────────────────────────────
export const ordersApi = {
  create: (body: CreateOrderBody) => post<{ order: Order }>('/orders', body),
  list: (page = 1) => get<{ orders: Order[]; total: number }>(`/orders?page=${page}`),
  get: (id: string) => get<{ order: Order }>(`/orders/${id}`),
}

// ─── Banners & Promotions ─────────────────────────────────────
export const bannersApi = {
  getActive: (type?: string) => {
    const qs = type ? `?type=${type}` : ''
    return get<{ banners: Banner[] }>(`/banners${qs}`)
  },
}

export const promotionsApi = {
  getActive: () => get<{ promotions: Promotion[] }>('/promotions'),
}

// ─── Guest Cart (localStorage) ───────────────────────────────
export interface GuestCartItem {
  product: Product
  quantity: number
  size: string
  color: string
}

const GUEST_CART_KEY = 'shop_guest_cart'

export const guestCart = {
  get: (): GuestCartItem[] => {
    try { return JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]') } catch { return [] }
  },
  save: (items: GuestCartItem[]) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items))
  },
  add: (product: Product, quantity = 1, size = '', color = '') => {
    const items = guestCart.get()
    const existing = items.find(i => i.product._id === product._id && i.size === size && i.color === color)
    if (existing) existing.quantity += quantity
    else items.push({ product, quantity, size, color })
    guestCart.save(items)
    return items
  },
  update: (productId: string, size: string, color: string, quantity: number) => {
    const items = guestCart.get().map(i =>
      i.product._id === productId && i.size === size && i.color === color ? { ...i, quantity } : i
    ).filter(i => i.quantity > 0)
    guestCart.save(items)
    return items
  },
  remove: (productId: string, size: string, color: string) => {
    const items = guestCart.get().filter(i => !(i.product._id === productId && i.size === size && i.color === color))
    guestCart.save(items)
    return items
  },
  clear: () => localStorage.removeItem(GUEST_CART_KEY),
}

// ─── Guest Order ──────────────────────────────────────────────
export interface GuestInfo {
  name: string
  email?: string
  phone: string
}

export const guestOrderApi = {
  create: (body: {
    items: { product: string; quantity: number; size?: string; color?: string }[]
    shippingAddress: { name: string; street: string; city: string; country: string; phone: string }
    guestInfo: GuestInfo
    couponCode?: string
    paymentMethod?: string
  }) => post<{ order: Order }>('/orders/guest', body),
}

// ─── Types ───────────────────────────────────────────────────
export interface User {
  _id: string
  name: string
  email: string
  phone?: string
  birthday?: string
  avatar?: string
  addresses?: Address[]
  isActive: boolean
  createdAt: string
}

export interface Address {
  _id: string
  label: string
  street: string
  city: string
  country: string
  phone: string
  isDefault: boolean
}

export interface Product {
  _id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  images: string[]
  sizes: string[]
  colors: string[]
  stock: number
  sold: number
  rating: number
  reviewCount: number
  status: string
  brand: { _id: string; name: string; logo: string }
  category: { _id: string; name: string; slug: string }
}

export interface CartItem {
  _id: string
  product: Product
  quantity: number
  size: string
  color: string
}

export interface Cart {
  _id: string
  user: string
  items: CartItem[]
}

export interface OrderItem {
  product: string
  name: string
  image: string
  price: number
  quantity: number
  size: string
  color: string
}

export interface Order {
  _id: string
  items: OrderItem[]
  subtotal: number
  discount: number
  shippingFee: number
  total: number
  status: string
  paymentStatus: string
  createdAt: string
}

export interface CreateOrderBody {
  items: { product: string; quantity: number; size?: string; color?: string }[]
  shippingAddress: Omit<Address, '_id' | 'isDefault'>
  paymentMethod?: string
  couponCode?: string
}

export interface Banner {
  _id: string
  title: string
  subtitle?: string
  image: string
  link?: string
  linkText?: string
  position: number
  isActive: boolean
  type: 'hero' | 'promo' | 'sidebar'
}

export interface Promotion {
  _id: string
  title: string
  description?: string
  image?: string
  badge?: string
  badgeColor?: string
  link?: string
  linkText?: string
  position: number
  isActive: boolean
  startDate?: string
  endDate?: string
}
