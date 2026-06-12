import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { authApi, getToken, setToken, removeToken, type User } from '../lib/api'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signup: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Restore session on mount
  useEffect(() => {
    const restore = async () => {
      if (!getToken()) { setLoading(false); return }
      try {
        const { user } = await authApi.me()
        setUser(user)
      } catch {
        removeToken()
      } finally {
        setLoading(false)
      }
    }
    restore()
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const data = await authApi.login({ email, password })
      setToken(data.token)
      localStorage.setItem('shop_refresh', data.refreshToken)
      setUser(data.user)
      return { ok: true }
    } catch (err: unknown) {
      return { ok: false, error: err instanceof Error ? err.message : 'Login failed' }
    }
  }

  const signup = async (name: string, email: string, password: string) => {
    try {
      const data = await authApi.register({ name, email, password })
      setToken(data.token)
      localStorage.setItem('shop_refresh', data.refreshToken)
      setUser(data.user)
      return { ok: true }
    } catch (err: unknown) {
      return { ok: false, error: err instanceof Error ? err.message : 'Signup failed' }
    }
  }

  const logout = async () => {
    try { await authApi.logout() } catch { /* ignore */ }
    removeToken()
    localStorage.removeItem('shop_refresh')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
