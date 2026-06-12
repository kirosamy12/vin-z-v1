import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

export default function SignUp() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [agreed, setAgreed] = useState(false)

  const passwordStrength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3
  const strengthLabel = ['', 'Weak', 'Good', 'Strong']
  const strengthColor = ['', '#e53e3e', '#f6ad55', '#48bb78']

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError('Passwords do not match'); return }
    if (!agreed) { setError('Please agree to the Terms & Conditions'); return }
    setLoading(true)
    const result = await signup(name, email, password)
    setLoading(false)
    if (!result.ok) { setError(result.error || 'Something went wrong'); return }
    navigate('/')
  }

  const s = {
    page: { minHeight: '100vh', background: 'linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', fontFamily: "'Satoshi', system-ui, sans-serif" } as React.CSSProperties,
    container: { width: '100%', maxWidth: '440px' } as React.CSSProperties,
    logo: { textAlign: 'center' as const, marginBottom: '36px' },
    logoText: { fontSize: '26px', fontWeight: 800, color: '#111', letterSpacing: '-0.5px', fontFamily: 'Integral CF, sans-serif', cursor: 'pointer' } as React.CSSProperties,
    logoSub: { color: '#aaa', fontSize: '13px', marginTop: '4px' } as React.CSSProperties,
    card: { background: '#fff', borderRadius: '24px', padding: '36px', border: '1px solid #efefef', boxShadow: '0 8px 40px rgba(0,0,0,0.06)' } as React.CSSProperties,
    title: { fontSize: '22px', fontWeight: 700, color: '#111', marginBottom: '4px' } as React.CSSProperties,
    subtitle: { color: '#999', fontSize: '14px', marginBottom: '28px' } as React.CSSProperties,
    form: { display: 'flex', flexDirection: 'column' as const, gap: '16px' },
    label: { display: 'block', fontSize: '13px', fontWeight: 600, color: '#555', marginBottom: '6px' } as React.CSSProperties,
    input: { width: '100%', border: '1.5px solid #efefef', borderRadius: '12px', padding: '13px 16px', fontSize: '14px', outline: 'none', background: '#fafafa', boxSizing: 'border-box' as const, transition: 'border-color 0.2s, background 0.2s', color: '#111' },
    inputWrap: { position: 'relative' as const },
    showBtn: { position: 'absolute' as const, right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#bbb', fontSize: '12px', fontWeight: 600 },
    error: { background: '#fff5f5', border: '1px solid #ffd0d0', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', color: '#e53e3e' } as React.CSSProperties,
    submitBtn: { background: '#111', color: '#fff', border: 'none', borderRadius: '62px', padding: '14px', fontSize: '15px', fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s', marginTop: '4px', width: '100%' } as React.CSSProperties,
    divider: { display: 'flex', alignItems: 'center', gap: '12px', margin: '4px 0' } as React.CSSProperties,
    dividerLine: { flex: 1, height: '1px', background: '#f0f0f0' } as React.CSSProperties,
    dividerText: { fontSize: '12px', color: '#ccc' } as React.CSSProperties,
    googleBtn: { background: '#fff', border: '1.5px solid #efefef', borderRadius: '62px', padding: '12px', fontSize: '14px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', width: '100%', transition: 'background 0.2s' } as React.CSSProperties,
    footer: { textAlign: 'center' as const, marginTop: '24px', fontSize: '14px', color: '#999' },
    footerLink: { color: '#111', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' } as React.CSSProperties,
  }

  return (
    <div style={s.page}>
      <div style={s.container}>
        <div style={s.logo}>
          <div style={s.logoText} onClick={() => navigate('/')}>VIN-Z</div>
          <p style={s.logoSub}>Create your account</p>
        </div>

        <div style={s.card}>
          <h2 style={s.title}>Sign Up</h2>
          <p style={s.subtitle}>Join thousands of fashion lovers today</p>

          <form onSubmit={handleSubmit} style={s.form}>

            {/* Name */}
            <div>
              <label style={s.label}>Full Name</label>
              <input
                type="text" value={name} onChange={e => setName(e.target.value)} required
                placeholder="Ahmed Mohamed" style={s.input}
                onFocus={e => { e.target.style.borderColor = '#111'; e.target.style.background = '#fff' }}
                onBlur={e => { e.target.style.borderColor = '#efefef'; e.target.style.background = '#fafafa' }}
              />
            </div>

            {/* Email */}
            <div>
              <label style={s.label}>Email Address</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)} required
                placeholder="example@email.com" style={s.input}
                onFocus={e => { e.target.style.borderColor = '#111'; e.target.style.background = '#fff' }}
                onBlur={e => { e.target.style.borderColor = '#efefef'; e.target.style.background = '#fafafa' }}
              />
            </div>

            {/* Password */}
            <div>
              <label style={s.label}>Password</label>
              <div style={s.inputWrap}>
                <input
                  type={showPassword ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)} required
                  placeholder="Min. 8 characters" style={{ ...s.input, paddingRight: '52px' }}
                  onFocus={e => { e.target.style.borderColor = '#111'; e.target.style.background = '#fff' }}
                  onBlur={e => { e.target.style.borderColor = '#efefef'; e.target.style.background = '#fafafa' }}
                />
                <button type="button" style={s.showBtn} onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {/* Strength bar */}
              {password.length > 0 && (
                <div style={{ marginTop: '8px' }}>
                  <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                    {[1, 2, 3].map(i => (
                      <div key={i} style={{ flex: 1, height: '3px', borderRadius: '99px', background: i <= passwordStrength ? strengthColor[passwordStrength] : '#f0f0f0', transition: 'background 0.3s' }} />
                    ))}
                  </div>
                  <span style={{ fontSize: '11px', color: strengthColor[passwordStrength], fontWeight: 600 }}>
                    {strengthLabel[passwordStrength]}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label style={s.label}>Confirm Password</label>
              <input
                type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required
                placeholder="••••••••" style={{ ...s.input, borderColor: confirm && confirm !== password ? '#ffd0d0' : '#efefef' }}
                onFocus={e => { e.target.style.borderColor = confirm !== password ? '#ffd0d0' : '#111'; e.target.style.background = '#fff' }}
                onBlur={e => { e.target.style.borderColor = confirm && confirm !== password ? '#ffd0d0' : '#efefef'; e.target.style.background = '#fafafa' }}
              />
              {confirm && confirm !== password && (
                <p style={{ fontSize: '12px', color: '#e53e3e', marginTop: '4px' }}>Passwords don't match</p>
              )}
            </div>

            {/* Terms */}
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
              <input
                type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)}
                style={{ marginTop: '2px', accentColor: '#111', width: '15px', height: '15px', flexShrink: 0 }}
              />
              <span style={{ fontSize: '13px', color: '#888', lineHeight: 1.5 }}>
                I agree to the{' '}
                <span style={{ color: '#111', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}>Terms & Conditions</span>
                {' '}and{' '}
                <span style={{ color: '#111', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}>Privacy Policy</span>
              </span>
            </label>

            {error && <div style={s.error}>{error}</div>}

            <button
              type="submit" disabled={loading} style={{ ...s.submitBtn, opacity: loading ? 0.6 : 1 }}
              onMouseEnter={e => { if (!loading) (e.currentTarget as HTMLElement).style.background = '#333' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#111' }}
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>

            <div style={s.divider}>
              <div style={s.dividerLine} />
              <span style={s.dividerText}>or sign up with</span>
              <div style={s.dividerLine} />
            </div>

            <button type="button" style={s.googleBtn}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#fafafa'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#fff'}
            >
              <svg width="18" height="18" viewBox="0 0 18 18">
                <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
                <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
                <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
          </form>
        </div>

        <p style={s.footer}>
          Already have an account?{' '}
          <span style={s.footerLink} onClick={() => navigate('/signin')}>Sign In</span>
        </p>
      </div>
    </div>
  )
}
