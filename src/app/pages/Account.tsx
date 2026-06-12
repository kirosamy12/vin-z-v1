import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

const mockOrders = [
  { id: '#ORD-001', date: 'Apr 28, 2026', items: 'T-Shirt with Tape Details', total: '$120', status: 'Delivered' },
  { id: '#ORD-002', date: 'Apr 20, 2026', items: 'Skinny Fit Jeans', total: '$240', status: 'Shipped' },
  { id: '#ORD-003', date: 'Apr 10, 2026', items: 'Checkered Shirt', total: '$180', status: 'Delivered' },
]

const statusColor: Record<string, string> = {
  Delivered: '#22c55e',
  Shipped: '#3b82f6',
  Processing: '#f59e0b',
  Cancelled: '#ef4444',
}

type Tab = 'profile' | 'orders' | 'addresses' | 'security'

export default function Account() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('profile')
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: '', birthday: '' })

  // Redirect if not logged in
  if (!user) {
    navigate('/signin')
    return null
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const s = {
    page: { minHeight: '100vh', background: '#fafafa', fontFamily: "'Satoshi', system-ui, sans-serif" } as React.CSSProperties,
    // Navbar
    nav: { background: '#fff', borderBottom: '1px solid #f0f0f0', padding: '0 100px', height: '72px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' } as React.CSSProperties,
    navLogo: { fontSize: '22px', fontWeight: 800, color: '#111', fontFamily: 'Integral CF, sans-serif', cursor: 'pointer' } as React.CSSProperties,
    navBack: { fontSize: '14px', color: '#888', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' } as React.CSSProperties,
    // Layout
    layout: { maxWidth: '1100px', margin: '0 auto', padding: '40px 24px', display: 'grid', gridTemplateColumns: '240px 1fr', gap: '28px', alignItems: 'start' } as React.CSSProperties,
    // Sidebar
    sidebar: { background: '#fff', borderRadius: '20px', border: '1px solid #f0f0f0', overflow: 'hidden' } as React.CSSProperties,
    avatar: { padding: '28px 24px', borderBottom: '1px solid #f5f5f5', display: 'flex', flexDirection: 'column' as const, alignItems: 'center', gap: '12px' },
    avatarCircle: { width: '64px', height: '64px', borderRadius: '50%', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 700, color: '#fff' } as React.CSSProperties,
    avatarName: { fontSize: '15px', fontWeight: 700, color: '#111', textAlign: 'center' as const },
    avatarEmail: { fontSize: '12px', color: '#aaa', textAlign: 'center' as const },
    navList: { padding: '12px 0' } as React.CSSProperties,
    navItem: (active: boolean) => ({
      display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 20px', fontSize: '14px', fontWeight: active ? 600 : 400,
      color: active ? '#111' : '#888', background: active ? '#f5f5f5' : 'transparent', cursor: 'pointer',
      borderRight: active ? '3px solid #111' : '3px solid transparent', transition: 'all 0.15s',
    } as React.CSSProperties),
    logoutBtn: { display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 20px', fontSize: '14px', color: '#ef4444', cursor: 'pointer', borderTop: '1px solid #f5f5f5', marginTop: '4px' } as React.CSSProperties,
    // Content
    content: { background: '#fff', borderRadius: '20px', border: '1px solid #f0f0f0', padding: '32px' } as React.CSSProperties,
    sectionTitle: { fontSize: '18px', fontWeight: 700, color: '#111', marginBottom: '6px' } as React.CSSProperties,
    sectionSub: { fontSize: '13px', color: '#aaa', marginBottom: '28px' } as React.CSSProperties,
    grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' } as React.CSSProperties,
    label: { display: 'block', fontSize: '12px', fontWeight: 600, color: '#666', marginBottom: '6px', textTransform: 'uppercase' as const, letterSpacing: '0.5px' },
    input: { width: '100%', border: '1.5px solid #efefef', borderRadius: '12px', padding: '12px 14px', fontSize: '14px', outline: 'none', background: '#fafafa', boxSizing: 'border-box' as const, color: '#111', transition: 'border-color 0.2s' },
    saveBtn: { background: '#111', color: '#fff', border: 'none', borderRadius: '62px', padding: '12px 32px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' } as React.CSSProperties,
    // Orders table
    table: { width: '100%', borderCollapse: 'collapse' as const },
    th: { textAlign: 'left' as const, padding: '10px 14px', fontSize: '11px', fontWeight: 700, color: '#aaa', textTransform: 'uppercase' as const, letterSpacing: '0.5px', borderBottom: '1px solid #f5f5f5' },
    td: { padding: '14px', fontSize: '14px', color: '#444', borderBottom: '1px solid #f9f9f9' },
  }

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: 'profile', label: 'My Profile', icon: '👤' },
    { key: 'orders', label: 'My Orders', icon: '📦' },
    { key: 'addresses', label: 'Addresses', icon: '📍' },
    { key: 'security', label: 'Security', icon: '🔒' },
  ]

  return (
    <div style={s.page}>
      {/* Navbar */}
      <div style={s.nav}>
        <div style={s.navLogo} onClick={() => navigate('/')}>VIN-Z</div>
        <div style={s.navBack} onClick={() => navigate('/')}>
          ← Back to Shop
        </div>
      </div>

      <div style={s.layout}>
        {/* Sidebar */}
        <div style={s.sidebar}>
          <div style={s.avatar}>
            <div style={s.avatarCircle}>{user.name[0].toUpperCase()}</div>
            <div>
              <div style={s.avatarName}>{user.name}</div>
              <div style={s.avatarEmail}>{user.email}</div>
            </div>
          </div>
          <div style={s.navList}>
            {tabs.map(t => (
              <div key={t.key} style={s.navItem(tab === t.key)} onClick={() => setTab(t.key)}>
                <span>{t.icon}</span>
                {t.label}
              </div>
            ))}
          </div>
          <div style={s.logoutBtn} onClick={handleLogout}>
            <span>🚪</span> Sign Out
          </div>
        </div>

        {/* Content */}
        <div style={s.content}>

          {/* Profile Tab */}
          {tab === 'profile' && (
            <form onSubmit={handleSave}>
              <div style={s.sectionTitle}>My Profile</div>
              <div style={s.sectionSub}>Manage your personal information</div>
              <div style={s.grid2}>
                <div>
                  <label style={s.label}>Full Name</label>
                  <input style={s.input} value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    onFocus={e => e.target.style.borderColor = '#111'} onBlur={e => e.target.style.borderColor = '#efefef'} />
                </div>
                <div>
                  <label style={s.label}>Email Address</label>
                  <input style={s.input} type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    onFocus={e => e.target.style.borderColor = '#111'} onBlur={e => e.target.style.borderColor = '#efefef'} />
                </div>
                <div>
                  <label style={s.label}>Phone Number</label>
                  <input style={s.input} placeholder="+20 100 000 0000" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                    onFocus={e => e.target.style.borderColor = '#111'} onBlur={e => e.target.style.borderColor = '#efefef'} />
                </div>
                <div>
                  <label style={s.label}>Birthday</label>
                  <input style={s.input} type="date" value={form.birthday} onChange={e => setForm(p => ({ ...p, birthday: e.target.value }))}
                    onFocus={e => e.target.style.borderColor = '#111'} onBlur={e => e.target.style.borderColor = '#efefef'} />
                </div>
              </div>
              <div style={{ marginTop: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <button type="submit" style={s.saveBtn}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#333'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#111'}
                >
                  Save Changes
                </button>
                {saved && <span style={{ fontSize: '13px', color: '#22c55e', fontWeight: 600 }}>✓ Saved successfully</span>}
              </div>
            </form>
          )}

          {/* Orders Tab */}
          {tab === 'orders' && (
            <div>
              <div style={s.sectionTitle}>My Orders</div>
              <div style={s.sectionSub}>{mockOrders.length} orders total</div>
              <table style={s.table}>
                <thead>
                  <tr>
                    {['Order', 'Date', 'Items', 'Total', 'Status'].map(h => (
                      <th key={h} style={s.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mockOrders.map(o => (
                    <tr key={o.id} style={{ cursor: 'pointer' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#fafafa'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                    >
                      <td style={{ ...s.td, fontWeight: 600, color: '#111', fontFamily: 'monospace' }}>{o.id}</td>
                      <td style={s.td}>{o.date}</td>
                      <td style={s.td}>{o.items}</td>
                      <td style={{ ...s.td, fontWeight: 700 }}>{o.total}</td>
                      <td style={s.td}>
                        <span style={{ background: statusColor[o.status] + '18', color: statusColor[o.status], padding: '4px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: 600 }}>
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Addresses Tab */}
          {tab === 'addresses' && (
            <div>
              <div style={s.sectionTitle}>My Addresses</div>
              <div style={s.sectionSub}>Manage your delivery addresses</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ border: '2px solid #111', borderRadius: '16px', padding: '20px', position: 'relative' }}>
                  <span style={{ position: 'absolute', top: '14px', right: '14px', background: '#111', color: '#fff', fontSize: '10px', fontWeight: 700, padding: '3px 8px', borderRadius: '99px' }}>DEFAULT</span>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#111', marginBottom: '8px' }}>Home</div>
                  <div style={{ fontSize: '13px', color: '#666', lineHeight: 1.7 }}>
                    {user.name}<br />
                    123 Main Street, Apt 4B<br />
                    Cairo, Egypt 11511<br />
                    +20 100 000 0000
                  </div>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                    <button style={{ fontSize: '13px', color: '#111', background: 'none', border: '1px solid #e0e0e0', borderRadius: '8px', padding: '6px 14px', cursor: 'pointer' }}>Edit</button>
                    <button style={{ fontSize: '13px', color: '#ef4444', background: 'none', border: '1px solid #ffd0d0', borderRadius: '8px', padding: '6px 14px', cursor: 'pointer' }}>Delete</button>
                  </div>
                </div>
                <div style={{ border: '2px dashed #e8e8e8', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', minHeight: '160px' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = '#111'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = '#e8e8e8'}
                >
                  <span style={{ fontSize: '28px' }}>+</span>
                  <span style={{ fontSize: '14px', color: '#aaa', fontWeight: 500 }}>Add New Address</span>
                </div>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {tab === 'security' && (
            <div>
              <div style={s.sectionTitle}>Security</div>
              <div style={s.sectionSub}>Manage your password and account security</div>
              <div style={{ maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {[
                  { label: 'Current Password', placeholder: '••••••••' },
                  { label: 'New Password', placeholder: 'Min. 8 characters' },
                  { label: 'Confirm New Password', placeholder: '••••••••' },
                ].map(f => (
                  <div key={f.label}>
                    <label style={s.label}>{f.label}</label>
                    <input type="password" placeholder={f.placeholder} style={s.input}
                      onFocus={e => e.target.style.borderColor = '#111'} onBlur={e => e.target.style.borderColor = '#efefef'} />
                  </div>
                ))}
                <button style={{ ...s.saveBtn, alignSelf: 'flex-start', marginTop: '8px' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#333'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#111'}
                >
                  Update Password
                </button>
              </div>

              <div style={{ marginTop: '36px', paddingTop: '28px', borderTop: '1px solid #f5f5f5' }}>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#ef4444', marginBottom: '6px' }}>Danger Zone</div>
                <div style={{ fontSize: '13px', color: '#aaa', marginBottom: '16px' }}>Once you delete your account, there is no going back.</div>
                <button style={{ background: '#fff', color: '#ef4444', border: '1.5px solid #ffd0d0', borderRadius: '62px', padding: '10px 24px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                  Delete Account
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
