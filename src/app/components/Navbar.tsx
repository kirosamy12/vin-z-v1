import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { ShoppingBag, User, Search, Menu, X, ChevronRight } from 'lucide-react'

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  return isMobile
}

export default function Navbar() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { count, toggleCart } = useCart()
  const isMobile = useIsMobile()
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    { label: 'Home', path: '/' },
    { label: 'Products', path: '/products' },
    { label: 'Brands', path: '/brands' },
    { label: 'On Sale', path: '/products?sort=-price' },
  ]

  return (
    <>
      <nav style={{
        background: '#fff',
        borderBottom: '1px solid rgba(0,0,0,0.08)',
        padding: isMobile ? '0 20px' : '0 100px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        fontFamily: 'system-ui, sans-serif',
      }}>
        {/* Hamburger — mobile only */}
        {isMobile && (
          <button
            onClick={() => setMenuOpen(o => !o)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', color: '#111' }}
            aria-label="Menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        )}

        {/* Logo */}
        <div
          onClick={() => { navigate('/'); setMenuOpen(false) }}
          style={{ fontSize: isMobile ? '18px' : '22px', fontWeight: 800, color: '#111', fontFamily: 'Integral CF, sans-serif', cursor: 'pointer', letterSpacing: '-0.5px' }}
        >
          VIN-Z
        </div>

        {/* Desktop links */}
        {!isMobile && (
          <div style={{ display: 'flex', gap: '28px', alignItems: 'center', fontSize: '15px' }}>
            {links.map(link => (
              <span
                key={link.label}
                onClick={() => navigate(link.path)}
                style={{ color: '#555', cursor: 'pointer', transition: 'color 0.15s' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#111'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#555'}
              >
                {link.label}
              </span>
            ))}
          </div>
        )}

        {/* Icons */}
        <div style={{ display: 'flex', gap: isMobile ? '12px' : '16px', alignItems: 'center' }}>
          {!isMobile && (
            <div style={{ position: 'relative' }}>
              <input
                placeholder="Search..."
                style={{
                  border: '1.5px solid #efefef', borderRadius: '62px',
                  padding: '7px 16px 7px 36px', fontSize: '13px', outline: 'none', width: '160px',
                }}
              />
              <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#999', pointerEvents: 'none' }} />
            </div>
          )}
          <span
            onClick={toggleCart}
            style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: '#111', transition: 'transform 0.15s', position: 'relative' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'scale(1.15)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'scale(1)'}
            title="Cart"
          >
            <ShoppingBag size={22} />
            {count > 0 && (
              <span style={{
                position: 'absolute', top: '-6px', right: '-6px',
                background: '#111', color: '#fff', borderRadius: '50%',
                width: '16px', height: '16px', fontSize: '10px', fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                pointerEvents: 'none',
              }}>
                {count > 9 ? '9+' : count}
              </span>
            )}
          </span>
          <span
            onClick={() => navigate(user ? '/account' : '/signin')}
            style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: '#111', transition: 'transform 0.15s' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'scale(1.15)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'scale(1)'}
            title={user ? user.name : 'Sign In'}
          >
            <User size={22} />
          </span>
        </div>
      </nav>

      {/* Mobile menu drawer */}
      {isMobile && menuOpen && (
        <div style={{
          position: 'fixed', top: '64px', left: 0, right: 0, bottom: 0,
          background: '#fff', zIndex: 99, padding: '24px 20px',
          display: 'flex', flexDirection: 'column', gap: '4px',
          borderTop: '1px solid rgba(0,0,0,0.08)',
          animation: 'slideDown 0.2s ease',
        }}>
          {/* Mobile search */}
          <div style={{ position: 'relative', marginBottom: '16px' }}>
            <input
              placeholder="Search..."
              style={{
                width: '100%', border: '1.5px solid #efefef', borderRadius: '62px',
                padding: '11px 16px 11px 40px', fontSize: '15px', outline: 'none', boxSizing: 'border-box',
              }}
            />
            <Search size={15} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#999', pointerEvents: 'none' }} />
          </div>

          {links.map(link => (
            <button
              key={link.label}
              onClick={() => { navigate(link.path); setMenuOpen(false) }}
              style={{
                background: 'none', border: 'none', textAlign: 'left',
                padding: '14px 0', fontSize: '17px', fontWeight: 600, color: '#111',
                cursor: 'pointer', borderBottom: '1px solid rgba(0,0,0,0.06)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}
            >
              {link.label}
              <ChevronRight size={18} color="#ccc" />
            </button>
          ))}
        </div>
      )}

      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px) }
          to   { opacity: 1; transform: translateY(0) }
        }
      `}</style>
    </>
  )
}
