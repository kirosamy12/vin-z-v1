import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router'
import { motion, AnimatePresence } from 'motion/react'
import { useEffect } from 'react'
import Homepage from './pages/Homepage'
import CategoryPage from '../imports/CategoryPage/CategoryPage'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import ResponsiveScaler from './components/ResponsiveScaler'
import UIEnhancements from './components/UIEnhancements'
import ShopDropdown from './components/ShopDropdown'
import NewArrivalsSection from './components/NewArrivalsSection'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import Account from './pages/Account'
import Brands from './pages/Brands'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import CartDrawer from './components/CartDrawer'
import { usePresence } from './hooks/usePresence'

// Scroll to top on every route change
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function useInjectNavigation() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()

  useEffect(() => {
    // Run injection multiple times to catch late-rendering Figma elements
    const inject = () => {
      const all = Array.from(document.querySelectorAll('*')) as HTMLElement[]

    for (const el of all) {
      const text = el.textContent?.trim() ?? ''
      const tag = el.tagName

      // VIN-Z logo → home
      if (text === 'VIN-Z' && tag === 'P') {
        const parent = el.parentElement
        if (parent) {
          parent.style.cursor = 'pointer'
          parent.onclick = () => navigate('/')
        }
      }

      // Shop Now → products
      if (text === 'Shop Now' && tag === 'P') {
        const btn = el.closest('div') as HTMLElement
        if (btn) { btn.style.cursor = 'pointer'; btn.onclick = () => navigate('/products') }
      }

      // View All → products
      if (text === 'View All' && tag === 'P') {
        const btn = el.closest('div') as HTMLElement
        if (btn) { btn.style.cursor = 'pointer'; btn.onclick = () => navigate('/products') }
      }

      // Nav links → category
      if ((text === 'On Sale' || text === 'New Arrivals') && tag === 'P') {
        el.style.cursor = 'pointer'
        el.onclick = () => navigate('/category')
      }

      // Brands nav link → brands page
      if (text === 'Brands' && tag === 'P') {
        el.style.cursor = 'pointer'
        el.onclick = () => navigate('/brands')
      }

      // Category style cards (Casual, Formal, Party, Gym) → category
      if (['Casual', 'Formal', 'Party', 'Gym'].includes(text) && tag === 'P') {
        let card = el.parentElement
        while (card && !(card.className?.includes('overflow-clip') && card.className?.includes('rounded-[20px]'))) {
          card = card.parentElement
        }
        if (card) { card.style.cursor = 'pointer'; card.onclick = () => navigate('/category') }
      }

      // Product cards → product detail
      if (tag === 'DIV' && el.className?.includes('bg-[#f0eeed]') && el.className?.includes('rounded-[20px]')) {
        el.style.cursor = 'pointer'
        el.onclick = () => navigate('/product/1')
      }

      if (tag === 'DIV' && el.className?.includes('bg-[#f0f0f0]') && el.className?.includes('rounded-[20px]')) {
        el.style.cursor = 'pointer'
        el.onclick = () => navigate('/product/1')
      }

      // Go to Checkout → cart
      if ((text === 'Go to Checkout' || text === 'Proceed to Checkout') && tag === 'P') {
        const btn = el.closest('div') as HTMLElement
        if (btn) { btn.style.cursor = 'pointer'; btn.onclick = () => navigate('/cart') }
      }

      // Breadcrumb Home → home
      if (text === 'Home' && (tag === 'P' || tag === 'SPAN')) {
        el.style.cursor = 'pointer'
        el.onclick = () => navigate('/')
      }

      // "Sign Up Now" in announcement bar → signup
      if (text === 'Sign Up Now' && tag === 'SPAN') {
        el.style.cursor = 'pointer'
        el.onclick = () => navigate('/signup')
      }
    }

    // Cart icon — navbar icons wrapper (Frame8 contains Frame9=cart, Frame10=account)
    document.querySelectorAll('div').forEach((div) => {
      if (div.className?.includes?.('gap-[14px]') && div.className?.includes?.('items-start')) {
        const icons = div.querySelectorAll('[data-name="Frame"]')
        icons.forEach((icon, i) => {
          ;(icon as HTMLElement).style.cursor = 'pointer'
          if (i === 0) {
            // Frame9 = cart bag
            ;(icon as HTMLElement).onclick = (e) => { e.stopPropagation(); navigate('/cart') }
          }
          if (i === 1) {
            // Frame10 = account/user
            ;(icon as HTMLElement).onclick = (e) => { e.stopPropagation(); navigate(user ? '/account' : '/signin') }
          }
        })
      }
    })

    // Breadcrumb "Home" text → home
    document.querySelectorAll('p, span').forEach((el) => {
      if (el.textContent?.trim() === 'Home') {
        ;(el as HTMLElement).style.cursor = 'pointer'
        ;(el as HTMLElement).onclick = () => navigate('/')
      }
    })
  }

  // Run immediately and retry for late-rendering Figma elements
  inject()
  const t1 = setTimeout(inject, 300)
  const t2 = setTimeout(inject, 800)
  const t3 = setTimeout(inject, 1500)

  return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [location.pathname, navigate, user])
}

function AppRoutes() {
  useInjectNavigation()
  usePresence()
  const location = useLocation()

  return (
    <>
      <ScrollToTop />
      <UIEnhancements />
      <ShopDropdown />
      <CartDrawer />
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
        >
          <Routes location={location}>
            <Route path="/" element={<Homepage />} />
            <Route path="/category" element={<ResponsiveScaler><CategoryPage /></ResponsiveScaler>} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/account" element={<Account />} />
            <Route path="/brands" element={<Brands />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetail />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </BrowserRouter>
    </AuthProvider>
  )
}
